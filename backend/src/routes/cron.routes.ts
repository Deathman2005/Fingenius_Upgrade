import { Router } from 'express';
import { CronController } from '../controllers/cron.controller';

const router = Router();

router.get('/notifications', CronController.notifications);
router.post('/notifications', CronController.notifications);

export default router;
