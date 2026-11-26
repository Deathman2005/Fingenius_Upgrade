import { Router } from 'express';
import { RazorpayController } from '../controllers/razorpay.controller';
import { authenticate } from '../middleware/auth.middleware';
import { checkoutLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/checkout', authenticate, checkoutLimiter, RazorpayController.checkout);
router.post('/verify', authenticate, RazorpayController.verify);
router.post('/webhook', RazorpayController.webhook);

export default router;
