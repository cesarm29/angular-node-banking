import { Account } from '../../domain/entities/Account';

export interface IAccountRepository {
  findById(id: string): Promise<Account | null>;
  findByUserId(userId: string): Promise<Account[]>;
  findByAccountNumber(accountNumber: string): Promise<Account | null>;
  save(account: Account): Promise<Account>;
  update(account: Account): Promise<Account>;
}
