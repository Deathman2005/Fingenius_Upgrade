import { Router } from 'express';
import { TransactionController } from '../controllers/transaction.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateTransaction } from '../validators/transaction.validator';

const router = Router();

router.use(authenticate);

router.get('/', TransactionController.getTransactions);
router.post('/', validateTransaction, TransactionController.addTransaction);
router.put('/', validateTransaction, TransactionController.updateTransaction);
router.put('/:id', validateTransaction, TransactionController.updateTransaction);
router.delete('/', TransactionController.deleteTransaction);
router.delete('/:id', TransactionController.deleteTransaction);

export default router;
