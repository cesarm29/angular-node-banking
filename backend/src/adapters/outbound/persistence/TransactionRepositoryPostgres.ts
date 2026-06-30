import { Pool } from 'pg';
import { ITransactionRepository } from '../../../core/ports/outbound/ITransactionRepository';
import { Transaction, TransactionStatus } from '../../../core/domain/entities/Transaction';
import { Money } from '../../../core/domain/value-objects/Money';
import { Currency } from '../../../core/domain/value-objects/Currency';
import { TransactionType } from '../../../core/domain/value-objects/TransactionType';

export class TransactionRepositoryPostgres implements ITransactionRepository {
  constructor(private readonly pool: Pool) {}

  async findById(id: string): Promise<Transaction | null> {
    const result = await this.pool.query('SELECT * FROM transactions WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findByAccountId(accountId: string): Promise<Transaction[]> {
    const result = await this.pool.query(
      'SELECT * FROM transactions WHERE from_account_id = $1 OR to_account_id = $1 ORDER BY created_at DESC',
      [accountId]
    );
    return result.rows.map(row => this.mapRow(row));
  }

  async save(transaction: Transaction): Promise<Transaction> {
    const result = await this.pool.query(
      `INSERT INTO transactions (id, from_account_id, to_account_id, amount, currency, type, description, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [transaction.id, transaction.fromAccountId, transaction.toAccountId, transaction.amount.amount, transaction.amount.currency, transaction.type, transaction.description, transaction.status, transaction.createdAt]
    );
    return this.mapRow(result.rows[0]);
  }

  async update(transaction: Transaction): Promise<Transaction> {
    const result = await this.pool.query(
      'UPDATE transactions SET status = $1 WHERE id = $2 RETURNING *',
      [transaction.status, transaction.id]
    );
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: any): Transaction {
    return {
      id: row.id,
      fromAccountId: row.from_account_id,
      toAccountId: row.to_account_id,
      amount: new Money(parseFloat(row.amount), row.currency as Currency),
      type: row.type as TransactionType,
      description: row.description,
      status: row.status as TransactionStatus,
      createdAt: row.created_at
    };
  }
}
