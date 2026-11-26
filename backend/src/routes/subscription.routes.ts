import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateSubscription } from '../validators/subscription.validator';

const router = Router();

router.use(authenticate);

router.get('/', SubscriptionController.getSubscriptions);
router.post('/', validateSubscription, SubscriptionController.addSubscription);
router.put('/', validateSubscription, SubscriptionController.updateSubscription);
router.put('/:id', validateSubscription, SubscriptionController.updateSubscription);
router.delete('/', SubscriptionController.deleteSubscription);
router.delete('/:id', SubscriptionController.deleteSubscription);

export default router;
