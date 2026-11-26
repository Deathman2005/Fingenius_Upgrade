import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import transactionRoutes from './transaction.routes';
import budgetRoutes from './budget.routes';
import subscriptionRoutes from './subscription.routes';
import coachRoutes from './coach.routes';
import taxRoutes from './tax.routes';
import portfolioRoutes from './portfolio.routes';
import ocrRoutes from './ocr.routes';
import jointOptimizeRoutes from './jointOptimize.routes';
import razorpayRoutes from './razorpay.routes';
import cronRoutes from './cron.routes';
import aiAdviceRoutes from './aiAdvice.routes';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const apiRouter = Router();

// Health check endpoint
apiRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Primary API resource routes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/profile', userRoutes);
apiRouter.get('/partner', authenticate, UserController.getPartner);
apiRouter.use('/transactions', transactionRoutes);
apiRouter.use('/budgets', budgetRoutes);
apiRouter.use('/subscriptions', subscriptionRoutes);
apiRouter.use('/coach', coachRoutes);
apiRouter.use('/tax', taxRoutes);
apiRouter.use('/portfolio', portfolioRoutes);
apiRouter.use('/ocr', ocrRoutes);
apiRouter.use('/joint-optimize', jointOptimizeRoutes);
apiRouter.use('/razorpay', razorpayRoutes);
apiRouter.use('/cron', cronRoutes);
apiRouter.use('/ai-advice', aiAdviceRoutes);

export default apiRouter;
