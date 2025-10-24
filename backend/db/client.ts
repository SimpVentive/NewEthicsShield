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

  try {
    console.log('[Database] Initializing MySQL connection...');
    await connectMySQL();
    isInitialized = true;
    console.log('[Database] MySQL connection initialized successfully');
    
    const mysql = getMySQL();
    const isHealthy = await mysql.healthCheck();
    
    if (!isHealthy) {
      throw new Error('Database health check failed');
    }
    
    console.log('[Database] Health check passed ✓');
  } catch (error) {
    console.error('[Database] Initialization failed:', error);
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
