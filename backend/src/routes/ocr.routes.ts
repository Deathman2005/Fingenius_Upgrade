import { Router } from 'express';
import { OCRController } from '../controllers/ocr.controller';
import { authenticate } from '../middleware/auth.middleware';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/', authenticate, aiLimiter, OCRController.scan);

export default router;
