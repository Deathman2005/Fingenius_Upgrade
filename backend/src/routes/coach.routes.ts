import { Router } from 'express';
import { CoachController } from '../controllers/coach.controller';
import { requirePremium } from '../middleware/auth.middleware';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', requirePremium, aiLimiter, CoachController.getAdvice);

export default router;
