import { connectMySQL, getMySQL } from './mysql-client';
import { mysqlRepository } from './mysql-repository';

export { connectMySQL, getMySQL };
export { mysqlRepository as repository };
export { mysqlRepository as db };
export { MySQLClient } from './mysql-client';
export { MySQLRepository } from './mysql-repository';
export * from './types';

let isInitialized = false;

export async function initializeDatabase(): Promise<void> {
  if (isInitialized) {
    console.log('[Database] Already initialized');
    return;
  }

  if (!process.env.MYSQL_HOST) {
    console.warn('[Database] MySQL configuration not found in environment variables');
    console.warn('[Database] Server will run in demo mode without database');
    throw new Error('MySQL configuration not found');
  }

  try {
    console.log('[Database] Initializing MySQL connection...');
    console.log('[Database] Connecting to:', process.env.MYSQL_HOST);
    console.log('[Database] Database:', process.env.MYSQL_DATABASE);
    console.log('[Database] User:', process.env.MYSQL_USER);
    
    await connectMySQL();
    isInitialized = true;
    console.log('[Database] MySQL connection initialized successfully');
    
    const mysql = getMySQL();
    const isHealthy = await mysql.healthCheck();
    
    if (!isHealthy) {
      throw new Error('Database health check failed');
    }
    
    console.log('[Database] Health check passed ✓');
  } catch (error: any) {
    console.error('[Database] Initialization failed:', error);
    console.error('[Database] Error type:', error.constructor.name);
    console.error('[Database] Error code:', error.code);
    console.error('[Database] Error errno:', error.errno);
    throw error;
  }
}

export async function closeDatabase(): Promise<void> {
  if (!isInitialized) {
    return;
  }

  try {
    const mysql = getMySQL();
    await mysql.disconnect();
    isInitialized = false;
    console.log('[Database] MySQL connection closed');
  } catch (error) {
    console.error('[Database] Error closing connection:', error);
    throw error;
  }
}

export default {
  initialize: initializeDatabase,
  close: closeDatabase,
  repository: mysqlRepository,
};
