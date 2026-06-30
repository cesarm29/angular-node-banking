import { v4 as uuid } from 'uuid';
import { ITransactionService } from '../ports/inbound/ITransactionService';
import { ITransactionRepository } from '../ports/outbound/ITransactionRepository';
import { IAccountRepository } from '../ports/outbound/IAccountRepository';
import { Transaction, TransactionStatus } from '../domain/entities/Transaction';
import { Money } from '../domain/value-objects/Money';
import { Currency } from '../domain/value-objects/Currency';
import { TransactionType } from '../domain/value-objects/TransactionType';
import { DomainException } from '../domain/exceptions/DomainException';

export class TransactionService implements ITransactionService {
  constructor(
    private readonly transactionRepository: ITransactionRepository,
    private readonly accountRepository: IAccountRepository
  ) {}

  async create(fromAccountId: string, toAccountId: string, amount: number, currency: Currency, description: string): Promise<Transaction> {
    const fromAccount = await this.accountRepository.findById(fromAccountId);
    if (!fromAccount) {
      throw new DomainException('Source account not found', 'ACCOUNT_NOT_FOUND');
    }

    const toAccount = await this.accountRepository.findById(toAccountId);
    if (!toAccount) {
      throw new DomainException('Destination account not found', 'ACCOUNT_NOT_FOUND');
    }

    const money = new Money(amount, currency);

    if (fromAccount.balance.isGreaterThan(money) === false && fromAccount.balance.amount !== money.amount) {
      if (fromAccount.balance.amount < money.amount) {
        throw new DomainException('Insufficient funds', 'INSUFFICIENT_FUNDS');
      }
    }

    if (fromAccount.balance.amount < money.amount) {
      throw new DomainException('Insufficient funds', 'INSUFFICIENT_FUNDS');
    }

    const transaction: Transaction = {
      id: uuid(),
      fromAccountId,
      toAccountId,
      amount: money,
      type: TransactionType.TRANSFER,
      description,
      status: 'COMPLETED',
      createdAt: new Date()
    };

    fromAccount.balance = fromAccount.balance.subtract(money);
    toAccount.balance = toAccount.balance.add(money);

    await this.accountRepository.update(fromAccount);
    await this.accountRepository.update(toAccount);

    return this.transactionRepository.save(transaction);
  }

  async getByAccount(accountId: string): Promise<Transaction[]> {
    return this.transactionRepository.findByAccountId(accountId);
  }

  async getById(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findById(id);
    if (!transaction) {
      throw new DomainException('Transaction not found', 'TRANSACTION_NOT_FOUND');
    }
    return transaction;
  }
}
