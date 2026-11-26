import { Router } from 'express';
import multer from 'multer';
import { PortfolioController } from '../controllers/portfolio.controller';
import { requirePremium } from '../middleware/auth.middleware';
import { aiLimiter } from '../middleware/rateLimiter';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' && file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type: Only PDF documents are allowed.'));
    }
  },
});

router.post('/', requirePremium, aiLimiter, upload.single('file'), PortfolioController.analyze);

export default router;
