import dotenv from 'dotenv';
dotenv.config();

import { getPool } from './adapters/outbound/persistence/DatabaseConnection';
import { createContainer } from './adapters/config/DependencyInjection';
import { createApp } from './adapters/config/createApp';
import { initializeDatabase } from './adapters/outbound/persistence/initDb';

async function main(): Promise<void> {
  const pool = getPool();

  await initializeDatabase(pool);

  const container = createContainer(pool);
  const app = createApp(container);

  const port = parseInt(process.env.PORT || '3001', 10);

  app.listen(port, () => {
    console.log(`Banking API running on port ${port}`);
  });
}

main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
