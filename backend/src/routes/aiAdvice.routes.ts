import { Router } from 'express';
import { AIAdviceController } from '../controllers/aiAdvice.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', AIAdviceController.getHistory);
router.post('/', AIAdviceController.saveAdvice);

export default router;
