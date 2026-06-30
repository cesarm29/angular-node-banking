import { Transaction } from '../../domain/entities/Transaction';
import { Currency } from '../../domain/value-objects/Currency';

export interface ITransactionService {
  create(fromAccountId: string, toAccountId: string, amount: number, currency: Currency, description: string): Promise<Transaction>;
  getByAccount(accountId: string): Promise<Transaction[]>;
  getById(id: string): Promise<Transaction>;
}
