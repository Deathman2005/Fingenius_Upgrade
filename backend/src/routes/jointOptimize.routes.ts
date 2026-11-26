import { Router } from 'express';
import { JointOptimizeController } from '../controllers/jointOptimize.controller';
import { authenticate } from '../middleware/auth.middleware';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', authenticate, aiLimiter, JointOptimizeController.optimize);

export default router;
