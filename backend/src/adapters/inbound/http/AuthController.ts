import { Router, Request, Response } from 'express';
import { IAuthService } from '../../../core/ports/inbound/IAuthService';
import { DomainException } from '../../../core/domain/exceptions/DomainException';

export function AuthController(authService: IAuthService): Router {
  const router = Router();

  router.post('/register', async (req: Request, res: Response) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        res.status(400).json({ error: 'Name, email and password are required' });
        return;
      }
      const result = await authService.register(name, email, password);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(400).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(401).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  router.post('/validate', async (req: Request, res: Response) => {
    try {
      const { token } = req.body;
      if (!token) {
        res.status(400).json({ error: 'Token is required' });
        return;
      }
      const user = await authService.validateToken(token);
      res.json(user);
    } catch (error) {
      if (error instanceof DomainException) {
        res.status(401).json({ error: error.message, code: error.code });
        return;
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}
