import { Router, Request, Response } from 'express';
import { ITransactionService } from '../../../core/ports/inbound/ITransactionService';
import { DomainException } from '../../../core/domain/exceptions/DomainException';
import { authMiddleware, AuthRequest } from './authMiddleware';
import { Currency } from '../../../core/domain/value-objects/Currency';

export function TransactionController(transactionService: ITransactionService): Router {
  const router = Router();

  router.use(authMiddleware);

  router.post('/', async (req: AuthRequest, res: Response) => {
    try {
      const { fromAccountId, toAccountId, amount, currency, description } = req.body;
      if (!fromAccountId || !toAccountId || !amount || !currency) {
        res.status(400).json({ error: 'fromAccountId, toAccountId, amount and currency are required' });
        return;
      }
      const transaction = await transactionService.create(fromAccountId, toAccountId, amount, currency as Currency, description || '');
      res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(400).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/', async (req: AuthRequest, res: Response) => {
    try {
      const accountId = req.query.accountId as string;
      if (!accountId) {
        res.status(400).json({ error: 'accountId query parameter is required' });
        return;
      }
      const transactions = await transactionService.getByAccount(accountId);
      res.json(transactions);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(404).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}
