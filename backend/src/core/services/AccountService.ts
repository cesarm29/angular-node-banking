import { v4 as uuid } from 'uuid';
import { IAccountService } from '../ports/inbound/IAccountService';
import { IAccountRepository } from '../ports/outbound/IAccountRepository';
import { Account } from '../domain/entities/Account';
import { AccountType } from '../domain/value-objects/AccountType';
import { AccountStatus } from '../domain/value-objects/AccountStatus';
import { Currency } from '../domain/value-objects/Currency';
import { Money } from '../domain/value-objects/Money';
import { DomainException } from '../domain/exceptions/DomainException';

export class AccountService implements IAccountService {
  constructor(private readonly accountRepository: IAccountRepository) {}

  async create(userId: string, type: AccountType, currency: Currency): Promise<Account> {
    const account: Account = {
      id: uuid(),
      userId,
      accountNumber: this.generateAccountNumber(),
      type,
      currency,
      balance: new Money(0, currency),
      status: AccountStatus.ACTIVE,
      createdAt: new Date()
    };

    return this.accountRepository.save(account);
  }

  async getByUser(userId: string): Promise<Account[]> {
    return this.accountRepository.findByUserId(userId);
  }

  async getById(id: string): Promise<Account> {
    const account = await this.accountRepository.findById(id);
    if (!account) {
      throw new DomainException('Account not found', 'ACCOUNT_NOT_FOUND');
    }
    return account;
  }

  async getBalance(id: string): Promise<{ amount: number; currency: string }> {
    const account = await this.getById(id);
    return { amount: account.balance.amount, currency: account.currency };
  }

  async freeze(id: string): Promise<Account> {
    const account = await this.getById(id);
    if (account.status === AccountStatus.CLOSED) {
      throw new DomainException('Cannot freeze a closed account', 'ACCOUNT_CLOSED');
    }
    account.status = AccountStatus.FROZEN;
    return this.accountRepository.update(account);
  }

  async close(id: string): Promise<Account> {
    const account = await this.getById(id);
    if (account.status === AccountStatus.CLOSED) {
      throw new DomainException('Account is already closed', 'ACCOUNT_CLOSED');
    }
    if (account.balance.amount > 0) {
      throw new DomainException('Cannot close account with positive balance', 'BALANCE_NOT_ZERO');
    }
    account.status = AccountStatus.CLOSED;
    return this.accountRepository.update(account);
  }

  private generateAccountNumber(): string {
    let num = '';
    for (let i = 0; i < 10; i++) {
      num += Math.floor(Math.random() * 10).toString();
    }
    return num;
  }
}
