import { Router } from 'express';
import { BudgetController } from '../controllers/budget.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBudget } from '../validators/budget.validator';

const router = Router();

router.use(authenticate);

router.get('/', BudgetController.getBudgets);
router.post('/', validateBudget, BudgetController.setBudget);

export default router;
