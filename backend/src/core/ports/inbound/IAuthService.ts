import { BankUser } from '../../domain/entities/BankUser';

export interface AuthPayload {
  user: Omit<BankUser, 'passwordHash'>;
  token: string;
}

export interface IAuthService {
  register(name: string, email: string, password: string): Promise<AuthPayload>;
  login(email: string, password: string): Promise<AuthPayload>;
  validateToken(token: string): Promise<Omit<BankUser, 'passwordHash'>>;
}
