import { Pool } from 'pg';
import { IAccountRepository } from '../../../core/ports/outbound/IAccountRepository';
import { Account } from '../../../core/domain/entities/Account';
import { AccountType } from '../../../core/domain/value-objects/AccountType';
import { AccountStatus } from '../../../core/domain/value-objects/AccountStatus';
import { Currency } from '../../../core/domain/value-objects/Currency';
import { Money } from '../../../core/domain/value-objects/Money';

export class AccountRepositoryPostgres implements IAccountRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<Account | null> {
    const result = await this.pool.query('SELECT * FROM accounts WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Account[]> {
    const result = await this.pool.query('SELECT * FROM accounts WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return result.rows.map(row => this.mapRow(row));
  }

  async findByAccountNumber(accountNumber: string): Promise<Account | null> {
    const result = await this.pool.query('SELECT * FROM accounts WHERE account_number = $1', [accountNumber]);
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async save(account: Account): Promise<Account> {
    const result = await this.pool.query(
      `INSERT INTO accounts (id, user_id, account_number, type, currency, balance_amount, balance_currency, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [account.id, account.userId, account.accountNumber, account.type, account.currency, account.balance.amount, account.balance.currency, account.status, account.createdAt]
    );
    return this.mapRow(result.rows[0]);
  }

  async update(account: Account): Promise<Account> {
    const result = await this.pool.query(
      `UPDATE accounts SET balance_amount = $1, status = $2 WHERE id = $3 RETURNING *`,
      [account.balance.amount, account.status, account.id]
    );
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: any): Account {
    return {
      id: row.id,
      userId: row.user_id,
      accountNumber: row.account_number,
      type: row.type as AccountType,
      currency: row.currency as Currency,
      balance: new Money(parseFloat(row.balance_amount), row.balance_currency as Currency),
      status: row.status as AccountStatus,
      createdAt: row.created_at
    };
  }
}
