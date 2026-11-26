import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Used when mounted at /api/profile
router.get('/', authenticate, UserController.getProfile);
router.put('/', authenticate, UserController.updateProfile);

// Also provide explicit sub-paths if mounted at /api/users
router.get('/profile', authenticate, UserController.getProfile);
router.put('/profile', authenticate, UserController.updateProfile);
router.get('/partner', authenticate, UserController.getPartner);

export default router;
