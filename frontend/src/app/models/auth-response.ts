import { BankUser } from './bank-user';

export interface AuthResponse {
  user: BankUser;
  token: string;
}
