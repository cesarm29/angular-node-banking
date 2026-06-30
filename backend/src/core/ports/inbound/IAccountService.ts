import { Account } from '../../domain/entities/Account';
import { AccountType } from '../../domain/value-objects/AccountType';
import { Currency } from '../../domain/value-objects/Currency';

export interface IAccountService {
  create(userId: string, type: AccountType, currency: Currency): Promise<Account>;
  getByUser(userId: string): Promise<Account[]>;
  getById(id: string): Promise<Account>;
  getBalance(id: string): Promise<{ amount: number; currency: string }>;
  freeze(id: string): Promise<Account>;
  close(id: string): Promise<Account>;
}
