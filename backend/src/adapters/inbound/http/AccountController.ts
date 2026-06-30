import { Router, Response } from 'express';
import { IAccountService } from '../../../core/ports/inbound/IAccountService';
import { DomainException } from '../../../core/domain/exceptions/DomainException';
import { AuthRequest, authMiddleware } from './authMiddleware';
import { AccountType } from '../../../core/domain/value-objects/AccountType';
import { Currency } from '../../../core/domain/value-objects/Currency';

export function AccountController(accountService: IAccountService): Router {
  const router = Router();

  router.use(authMiddleware);

  router.get('/', async (req: AuthRequest, res: Response) => {
    try {
      const accounts = await accountService.getByUser(req.userId!);
      res.json(accounts);
    } catch {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/', async (req: AuthRequest, res: Response) => {
    try {
      const { type, currency } = req.body;
      if (!type || !currency) {
        res.status(400).json({ error: 'Type and currency are required' });
        return;
      }
      const account = await accountService.create(req.userId!, type as AccountType, currency as Currency);
      res.status(201).json(account);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(400).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.get('/:id', async (req: AuthRequest, res: Response) => {
    try {
      const account = await accountService.getById(req.params.id);
      res.json(account);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(404).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/:id/freeze', async (req: AuthRequest, res: Response) => {
    try {
      const account = await accountService.freeze(req.params.id);
      res.json(account);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(400).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/:id/close', async (req: AuthRequest, res: Response) => {
    try {
      const account = await accountService.close(req.params.id);
      res.json(account);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(400).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}
