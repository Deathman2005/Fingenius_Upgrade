import { Request, Response } from 'express';
import { AuthRequest } from '../types';
import { PaymentService } from '../services/payment.service';

export class RazorpayController {
  static async checkout(req: AuthRequest, res: Response): Promise<void> {
    try {
      const orderData = await PaymentService.createCheckoutOrder(req.user!);
      res.status(200).json(orderData);
    } catch (error: any) {
      console.error('[RazorpayController] Checkout Error:', error);
      const desc = error?.error?.description || error?.message || '';
      let userMessage = 'Failed to initiate Razorpay checkout';

      if (error?.statusCode === 401 || desc.toLowerCase().includes('authentication failed')) {
        userMessage = 'Razorpay Authentication Failed: The RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET in backend/.env is invalid or expired. Please check your credentials on dashboard.razorpay.com.';
      } else if (desc) {
        userMessage = desc;
      } else if (error?.message) {
        userMessage = error.message;
      }

      res.status(400).json({
        error: userMessage,
        code: error?.statusCode === 401 ? 'RAZORPAY_AUTH_FAILED' : 'CHECKOUT_FAILED',
      });
    }
  }

  static async verify(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        res.status(400).json({ error: 'Missing payment signature verification parameters' });
        return;
      }

      const result = await PaymentService.verifyPayment(
        req.user!,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      res.status(200).json(result);
    } catch (error: any) {
      console.error('[RazorpayController] Verification Error:', error);
      res.status(400).json({ error: error.message || 'Payment verification failed' });
    }
  }

  static async webhook(req: Request, res: Response): Promise<void> {
    try {
      const signature = req.headers['x-razorpay-signature'] as string;
      if (!signature) {
        res.status(400).json({ error: 'Missing x-razorpay-signature header' });
        return;
      }

      const rawBody = (req as any).rawBody || JSON.stringify(req.body);
      const result = await PaymentService.handleWebhook(rawBody, signature);

      res.status(200).json(result);
    } catch (error: any) {
      console.error('[RazorpayController] Webhook Error:', error);
      res.status(400).json({ error: error.message || 'Webhook processing failed' });
    }
  }
}
