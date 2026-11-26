import { getRazorpayClient, verifyOrderPaymentSignature, verifyWebhookSignature } from '../utils/razorpay';
import { Payment, IPayment } from '../models/Payment';
import { User, IUser } from '../models/User';
import { WebhookEvent, IWebhookEvent } from '../models/WebhookEvent';
import { config } from '../config/environment';

export class PaymentService {
  static async createCheckoutOrder(user: IUser): Promise<{
    orderId: string;
    amount: number;
    currency: string;
    key: string;
    name: string;
    description: string;
    isMock?: boolean;
    prefill: { name: string; email?: string };
  }> {
    // If active premium is still ongoing, prevent duplicate checkout
    if (user.tier === 'premium' && (!user.premiumExpiresAt || new Date(user.premiumExpiresAt).getTime() > Date.now())) {
      throw new Error('Account already has an active FinGenius Premium subscription');
    }

    const keyId = config.razorpay.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
    let order: any;
    let isMock = false;

    try {
      const razorpay = getRazorpayClient();
      const amountInPaise = 19900; // ₹199.00

      order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `fg_${user._id.toString().substring(0, 8)}_${Date.now()}`,
        notes: {
          userId: user._id.toString(),
          username: user.username,
          email: user.email || '',
          plan: 'premium_monthly',
        },
      });
    } catch (orderErr: any) {
      const desc = orderErr?.error?.description || orderErr?.message || '';
      const isAuthError = orderErr?.statusCode === 401 || desc.toLowerCase().includes('authentication failed');

      // In non-production environments, if Razorpay API keys are invalid/expired on Razorpay's servers,
      // fallback to a development simulated checkout order so feature testing is never blocked.
      if (!config.isProduction && isAuthError) {
        console.warn('[PaymentService] Razorpay API rejected test keys (401 Authentication Failed). Activating Dev Simulation Mode.');
        isMock = true;
        order = {
          id: `order_sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          amount: 19900,
          currency: 'INR',
          receipt: `fg_sim_${user._id.toString().substring(0, 8)}`,
          notes: {
            userId: user._id.toString(),
            username: user.username,
            email: user.email || '',
            plan: 'premium_monthly',
          },
        };
      } else {
        throw orderErr;
      }
    }

    await Payment.create({
      userId: user._id,
      razorpayOrderId: order.id,
      amount: 199,
      currency: 'INR',
      status: 'created',
      planType: 'premium_monthly',
      metadata: {
        receipt: order.receipt,
        notes: order.notes,
        isMock,
      },
    });

    return {
      orderId: order.id,
      amount: order.amount as number,
      currency: order.currency,
      key: keyId,
      name: isMock ? 'FinGenius Premium (Dev Simulation)' : 'FinGenius Premium',
      description: isMock
        ? 'Monthly Premium Wealth Advisory (Development Simulated Mode)'
        : 'Monthly Premium Wealth Advisory Subscription',
      isMock,
      prefill: {
        name: user.full_name || user.username,
        email: user.email,
      },
    };
  }

  static async verifyPayment(
    user: IUser,
    orderId: string,
    paymentId: string,
    signature: string
  ): Promise<{ success: boolean; tier: string; premiumExpiresAt: Date; message: string }> {
    const isMockOrder = orderId.startsWith('order_sim_');

    if (isMockOrder) {
      if (config.isProduction) {
        throw new Error('Simulated payments are strictly forbidden in production');
      }
    } else {
      const isValidSignature = verifyOrderPaymentSignature(orderId, paymentId, signature);
      if (!isValidSignature) {
        throw new Error('Payment signature verification failed');
      }

      const razorpay = getRazorpayClient();
      const payment = await razorpay.payments.fetch(paymentId);

      if (!payment || (payment.status !== 'captured' && payment.status !== 'authorized')) {
        throw new Error('Payment is not captured or authorized');
      }

      if (payment.order_id !== orderId) {
        throw new Error('Payment order ID does not match');
      }
    }

    const paymentRecord = await Payment.findOne({
      razorpayOrderId: orderId,
      userId: user._id,
    });

    if (!paymentRecord) {
      throw new Error('Order record not found for this account');
    }

    paymentRecord.razorpayPaymentId = paymentId;
    paymentRecord.razorpaySignature = signature;
    paymentRecord.status = 'captured';
    if (!isMockOrder) {
      paymentRecord.metadata = {
        ...paymentRecord.metadata,
      };
    }
    await paymentRecord.save();

    // Calculate subscription expiration (+30 days, extending if currently active)
    const now = Date.now();
    const currentExpires = user.premiumExpiresAt ? new Date(user.premiumExpiresAt).getTime() : 0;
    const baseTime = currentExpires > now ? currentExpires : now;
    const newExpiresAt = new Date(baseTime + 30 * 24 * 60 * 60 * 1000);

    await User.findByIdAndUpdate(user._id, {
      $set: {
        tier: 'premium',
        premiumExpiresAt: newExpiresAt,
      },
    });

    return {
      success: true,
      tier: 'premium',
      premiumExpiresAt: newExpiresAt,
      message: isMockOrder
        ? 'Development simulated payment verified successfully! FinGenius Premium unlocked.'
        : 'Payment verified successfully and premium tier unlocked',
    };
  }

  static async handleWebhook(
    rawBody: string,
    signature: string
  ): Promise<{ received: boolean; status?: string; message?: string }> {
    const isValid = verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      throw new Error('Invalid webhook signature');
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const paymentEntity = payload.payload?.payment?.entity;
    const orderEntity = payload.payload?.order?.entity;

    // Determine deterministic unique event identifier
    const eventId =
      payload.event_id ||
      payload.id ||
      `${event}_${paymentEntity?.id || orderEntity?.id || Date.now()}`;

    // Webhook Idempotency Check
    const existing = await WebhookEvent.findOne({ provider: 'razorpay', eventId });
    if (existing) {
      if (existing.processingStatus === 'processed') {
        return {
          received: true,
          status: 'processed',
          message: 'Event already processed (idempotent)',
        };
      }
      if (existing.processingStatus === 'processing') {
        return {
          received: true,
          status: 'processing',
          message: 'Event is currently being processed',
        };
      }
    }

    let webhookRecord: IWebhookEvent | null = existing;
    if (!webhookRecord) {
      try {
        webhookRecord = await WebhookEvent.create({
          eventId,
          eventType: event,
          provider: 'razorpay',
          razorpayOrderId: paymentEntity?.order_id || orderEntity?.id,
          razorpayPaymentId: paymentEntity?.id,
          payload,
          processingStatus: 'processing',
          receivedAt: new Date(),
        });
      } catch (createErr: any) {
        if (createErr.code === 11000) {
          return {
            received: true,
            status: 'processed',
            message: 'Duplicate event already registered (idempotent)',
          };
        }
        throw createErr;
      }
    }

    try {
      if (event === 'payment.captured' || event === 'order.paid') {
        const orderId = paymentEntity?.order_id || orderEntity?.id;
        const paymentId = paymentEntity?.id;
        const userIdFromNotes = paymentEntity?.notes?.userId || orderEntity?.notes?.userId;

        let paymentRecord: IPayment | null = null;
        if (orderId) {
          paymentRecord = await Payment.findOne({ razorpayOrderId: orderId });
        }

        const targetUserId = paymentRecord?.userId || userIdFromNotes;

        if (targetUserId) {
          const targetUser = await User.findById(targetUserId);
          if (targetUser) {
            const now = Date.now();
            const currentExpires = targetUser.premiumExpiresAt
              ? new Date(targetUser.premiumExpiresAt).getTime()
              : 0;
            const baseTime = currentExpires > now ? currentExpires : now;
            const newExpiresAt = new Date(baseTime + 30 * 24 * 60 * 60 * 1000);

            await User.findByIdAndUpdate(targetUserId, {
              $set: {
                tier: 'premium',
                premiumExpiresAt: newExpiresAt,
              },
            });
          }

          if (paymentRecord) {
            paymentRecord.status = 'captured';
            if (paymentId) paymentRecord.razorpayPaymentId = paymentId;
            if (!paymentRecord.webhookEvents.includes(eventId)) {
              paymentRecord.webhookEvents.push(eventId);
            }
            await paymentRecord.save();
          } else if (orderId) {
            await Payment.create({
              userId: targetUserId,
              razorpayOrderId: orderId,
              razorpayPaymentId: paymentId,
              amount: (paymentEntity?.amount || 19900) / 100,
              currency: paymentEntity?.currency || 'INR',
              status: 'captured',
              planType: 'premium_monthly',
              webhookEvents: [eventId],
            });
          }
        }
      } else if (event === 'payment.failed') {
        const orderId = paymentEntity?.order_id;
        if (orderId) {
          await Payment.findOneAndUpdate(
            { razorpayOrderId: orderId },
            {
              $set: { status: 'failed' },
              $addToSet: { webhookEvents: eventId },
            }
          );
        }
      }

      webhookRecord.processingStatus = 'processed';
      webhookRecord.processedAt = new Date();
      await webhookRecord.save();

      return { received: true, status: 'processed' };
    } catch (err: any) {
      console.error('[PaymentService.handleWebhook] Processing error:', err);
      if (webhookRecord) {
        webhookRecord.processingStatus = 'failed';
        webhookRecord.errorMessage = err.message || 'Processing error';
        await webhookRecord.save();
      }
      return { received: true, status: 'failed', message: err.message };
    }
  }
}
