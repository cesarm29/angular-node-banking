import express from 'express';
import cors from 'cors';
import { Container } from './DependencyInjection';
import { AuthController } from '../inbound/http/AuthController';
import { AccountController } from '../inbound/http/AccountController';
import { TransactionController } from '../inbound/http/TransactionController';

export function createApp(container: Container): express.Application {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', AuthController(container.authService));
  app.use('/api/accounts', AccountController(container.accountService));
  app.use('/api/transactions', TransactionController(container.transactionService));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  return app;
}
