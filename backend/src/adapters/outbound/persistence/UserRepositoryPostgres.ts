import { Pool } from 'pg';
import { IUserRepository } from '../../../core/ports/outbound/IUserRepository';
import { BankUser } from '../../../core/domain/entities/BankUser';

export class UserRepositoryPostgres implements IUserRepository {
  constructor(private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<BankUser | null> {
    const result = await this.pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async findById(id: string): Promise<BankUser | null> {
    const result = await this.pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) return null;
    return this.mapRow(result.rows[0]);
  }

  async save(user: BankUser): Promise<BankUser> {
    const result = await this.pool.query(
      'INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user.id, user.name, user.email, user.passwordHash, user.createdAt]
    );
    return this.mapRow(result.rows[0]);
  }

  async update(user: BankUser): Promise<BankUser> {
    const result = await this.pool.query(
      'UPDATE users SET name = $1, email = $2, password_hash = $3 WHERE id = $4 RETURNING *',
      [user.name, user.email, user.passwordHash, user.id]
    );
    return this.mapRow(result.rows[0]);
  }

  private mapRow(row: any): BankUser {
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      createdAt: row.created_at
    };
  }
}
