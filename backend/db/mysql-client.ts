import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

export interface MySQLConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit?: number;
  queueLimit?: number;
  enableKeepAlive?: boolean;
  keepAliveInitialDelay?: number;
  waitForConnections?: boolean;
  ssl?: {
    rejectUnauthorized: boolean;
  };
}

const DEFAULT_CONFIG: Partial<MySQLConfig> = {
  connectionLimit: 100,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  waitForConnections: true,
};

export class MySQLClient {
  private pool: mysql.Pool | null = null;
  private config: MySQLConfig;
  private isConnected = false;

  constructor(config: MySQLConfig) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  async connect(): Promise<void> {
    if (this.isConnected && this.pool) {
      console.log('[MySQL] Already connected');
      return;
    }

    try {
      this.pool = mysql.createPool({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        connectionLimit: this.config.connectionLimit,
        queueLimit: this.config.queueLimit,
        enableKeepAlive: this.config.enableKeepAlive,
        keepAliveInitialDelay: this.config.keepAliveInitialDelay,
        waitForConnections: this.config.waitForConnections,
        ssl: this.config.ssl,
        timezone: '+00:00',
        dateStrings: false,
        supportBigNumbers: true,
        bigNumberStrings: false,
        multipleStatements: false,
        namedPlaceholders: true,
        rowsAsArray: false,
      });

      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();

      this.isConnected = true;
      console.log('[MySQL] Connection pool established successfully');
      console.log(`[MySQL] Pool size: ${this.config.connectionLimit}`);
    } catch (error) {
      console.error('[MySQL] Connection error:', error);
      throw new Error(`Failed to connect to MySQL: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async disconnect(): Promise<void> {
    if (!this.pool) {
      return;
    }

    try {
      await this.pool.end();
      this.isConnected = false;
      this.pool = null;
      console.log('[MySQL] Connection pool closed');
    } catch (error) {
      console.error('[MySQL] Error closing pool:', error);
      throw error;
    }
  }

  getPool(): mysql.Pool {
    if (!this.pool) {
      throw new Error('MySQL pool not initialized. Call connect() first.');
    }
    return this.pool;
  }

  async query<T = any>(
    sql: string,
    params?: any[] | Record<string, any>
  ): Promise<T[]> {
    const pool = this.getPool();
    try {
      const [rows] = await pool.query(sql, params);
      return rows as T[];
    } catch (error) {
      console.error('[MySQL] Query error:', error);
      console.error('[MySQL] SQL:', sql);
      console.error('[MySQL] Params:', params);
      throw error;
    }
  }

  async queryOne<T = any>(
    sql: string,
    params?: any[] | Record<string, any>
  ): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  async execute(
    sql: string,
    params?: any[] | Record<string, any>
  ): Promise<mysql.ResultSetHeader> {
    const pool = this.getPool();
    try {
      const [result] = await pool.execute(sql, params as any);
      return result as mysql.ResultSetHeader;
    } catch (error) {
      console.error('[MySQL] Execute error:', error);
      console.error('[MySQL] SQL:', sql);
      console.error('[MySQL] Params:', params);
      throw error;
    }
  }

  async transaction<T>(
    callback: (connection: mysql.PoolConnection) => Promise<T>
  ): Promise<T> {
    const pool = this.getPool();
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      console.error('[MySQL] Transaction error:', error);
      throw error;
    } finally {
      connection.release();
    }
  }

  async batchInsert(
    table: string,
    columns: string[],
    values: any[][],
    batchSize: number = 1000
  ): Promise<number> {
    if (values.length === 0) {
      return 0;
    }

    let totalInserted = 0;

    for (let i = 0; i < values.length; i += batchSize) {
      const batch = values.slice(i, i + batchSize);
      const placeholders = batch
        .map(() => `(${columns.map(() => '?').join(', ')})`)
        .join(', ');
      const flatValues = batch.flat();
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders}`;

      const result = await this.execute(sql, flatValues);
      totalInserted += result.affectedRows;
    }

    return totalInserted;
  }

  async healthCheck(): Promise<boolean> {
    try {
      const pool = this.getPool();
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();
      return true;
    } catch (error) {
      console.error('[MySQL] Health check failed:', error);
      return false;
    }
  }

  async getPoolStats(): Promise<{
    activeConnections: number;
    idleConnections: number;
    totalConnections: number;
    queueLength: number;
  }> {
    if (!this.pool) {
      return {
        activeConnections: 0,
        idleConnections: 0,
        totalConnections: 0,
        queueLength: 0,
      };
    }

    const pool = this.pool as any;
    return {
      activeConnections: pool._allConnections?.length - pool._freeConnections?.length || 0,
      idleConnections: pool._freeConnections?.length || 0,
      totalConnections: pool._allConnections?.length || 0,
      queueLength: pool._connectionQueue?.length || 0,
    };
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  escapeValue(value: any): string {
    return mysql.escape(value);
  }

  escapeIdentifier(identifier: string): string {
    return mysql.escapeId(identifier);
  }

  generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}

let globalMySQLClient: MySQLClient | null = null;

export function initMySQL(config: MySQLConfig): MySQLClient {
  if (!globalMySQLClient) {
    globalMySQLClient = new MySQLClient(config);
  }
  return globalMySQLClient;
}

export function getMySQL(): MySQLClient {
  if (!globalMySQLClient) {
    throw new Error('MySQL client not initialized. Call initMySQL() first.');
  }
  return globalMySQLClient;
}

export async function connectMySQL(config?: MySQLConfig): Promise<MySQLClient> {
  if (!process.env.MYSQL_HOST && !config) {
    console.warn('[MySQL] No database configuration found. Skipping connection.');
    console.warn('[MySQL] Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE environment variables.');
    throw new Error('MySQL configuration not found');
  }

  const defaultConfig: MySQLConfig = {
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'posh_compliance',
    connectionLimit: parseInt(process.env.MYSQL_CONNECTION_LIMIT || '100'),
    ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  };

  const client = initMySQL(config || defaultConfig);
  await client.connect();
  return client;
}

export default MySQLClient;
