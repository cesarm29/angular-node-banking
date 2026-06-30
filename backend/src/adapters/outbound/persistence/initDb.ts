import { Pool } from 'pg';

export async function initializeDatabase(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS accounts (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id),
        account_number VARCHAR(10) UNIQUE NOT NULL,
        type VARCHAR(20) NOT NULL,
        currency VARCHAR(3) NOT NULL,
        balance_amount DECIMAL(18,2) NOT NULL DEFAULT 0,
        balance_currency VARCHAR(3) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id UUID PRIMARY KEY,
        from_account_id UUID NOT NULL REFERENCES accounts(id),
        to_account_id UUID NOT NULL REFERENCES accounts(id),
        amount DECIMAL(18,2) NOT NULL,
        currency VARCHAR(3) NOT NULL,
        type VARCHAR(20) NOT NULL,
        description TEXT DEFAULT '',
        status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    console.log('Database tables initialized');
  } finally {
    client.release();
  }
}
