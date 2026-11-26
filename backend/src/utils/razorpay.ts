import Razorpay from 'razorpay';
import crypto from 'crypto';
import { config } from '../config/environment';

let razorpayClient: Razorpay | null = null;

export function getRazorpayClient(): Razorpay {
  if (!razorpayClient) {
    const keyId = config.razorpay.keyId?.trim();
    const keySecret = config.razorpay.keySecret?.trim();
    if (!keyId || !keySecret) {
      console.warn('[Razorpay] Warning: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not configured.');
    }
    razorpayClient = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
  return razorpayClient;
}

export function verifyOrderPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSignature, 'utf8')
    );
  } catch (err) {
    console.error('[Razorpay] Signature verification error:', err);
    return false;
  }
}

export function verifySubscriptionPaymentSignature(
  subscriptionId: string,
  paymentId: string,
  signature: string
): boolean {
  try {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${paymentId}|${subscriptionId}`)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSignature, 'utf8')
    );
  } catch (err) {
    console.error('[Razorpay] Subscription signature verification error:', err);
    return false;
  }
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  try {
    const secret = config.razorpay.webhookSecret;
    if (!secret) {
      console.warn('[Razorpay] Webhook secret not configured in backend.');
      return false;
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSignature, 'utf8')
    );
  } catch (err) {
    console.error('[Razorpay] Webhook signature verification error:', err);
    return false;
  }
}
