# MySQL Database Integration Documentation

## Overview
This document provides comprehensive documentation for the MySQL database integration in the POSH Compliance Management System. The system is designed with security, performance, and scalability as core principles.

## Table of Contents
1. [Architecture](#architecture)
2. [Database Schema](#database-schema)
3. [Security Measures](#security-measures)
4. [Performance Optimization](#performance-optimization)
5. [CRUD Operations](#crud-operations)
6. [Migration & Setup](#migration--setup)
7. [Connection Management](#connection-management)
8. [Error Handling](#error-handling)
9. [Best Practices](#best-practices)

## Architecture

### Database Structure
- **Database Engine**: MySQL 8.0+
- **Character Set**: utf8mb4_unicode_ci
- **Storage Engine**: InnoDB (for ACID compliance and foreign key support)
- **Connection Pool**: mysql2/promise with optimized settings

### Key Components

#### 1. MySQL Client (`mysql-client.ts`)
- Manages database connections using connection pooling
- Provides transaction support
- Implements security features (password hashing, input sanitization)
- Offers batch operations for performance

#### 2. MySQL Repository (`mysql-repository.ts`)
- Implements all CRUD operations
- Provides type-safe database interactions
- Includes audit logging for sensitive operations
- Handles complex queries with proper error handling

#### 3. Database Client (`client.ts`)
- Initialization and lifecycle management
- Health check functionality
- Unified interface for database operations

## Database Schema

### Core Tables

#### 1. **users** - Authentication & Authorization
```sql
- id: CHAR(36) PRIMARY KEY
- employee_id: VARCHAR(100) UNIQUE
- email: VARCHAR(300) UNIQUE NOT NULL
- password_hash: VARCHAR(255) NOT NULL (bcrypt hashed)
- name: VARCHAR(300) NOT NULL
- role: ENUM(employee, icc_member, presiding_officer, admin, ceo, chro, legal, case_manager)
- failed_login_attempts: INT DEFAULT 0
- account_locked_until: TIMESTAMP NULL
- two_factor_enabled: BOOLEAN DEFAULT FALSE
```

**Indexes:**
- idx_users_email (email)
- idx_users_employee_id (employee_id)
- idx_users_role (role)
- idx_users_is_active (is_active)

#### 2. **organizations** - Organization Information
```sql
- id: CHAR(36) PRIMARY KEY
- name: VARCHAR(500) NOT NULL
- registration_number: VARCHAR(100) UNIQUE
- total_employees: INT NOT NULL
- applicable_law: ENUM('ICC', 'LCC')
- state: VARCHAR(100)
- district: VARCHAR(200)
```

**Indexes:**
- idx_organizations_name (name(255))
- idx_organizations_state (state)
- FULLTEXT idx_organizations_search (name, district, state)

#### 3. **complaints** - Main Complaints Table
```sql
- id: CHAR(36) PRIMARY KEY
- complaint_id: VARCHAR(100) UNIQUE NOT NULL
- organization_id: CHAR(36) NOT NULL (FK)
- filing_date: TIMESTAMP NOT NULL
- status: ENUM(submitted, acknowledged, under_inquiry, closed, etc.)
- harassment_type: ENUM(physical_contact, demand_sexual_favours, etc.)
- severity: ENUM(minor, moderate, major, severe)
- description: TEXT NOT NULL (CHECK: LENGTH >= 100)
```

**Indexes:**
- idx_complaints_complaint_id (complaint_id)
- idx_complaints_filing_date (filing_date)
- idx_complaints_status (status)
- idx_complaints_composite (organization_id, status, filing_date)
- FULLTEXT idx_complaints_search (description, incident_location, respondent_name)

#### 4. **inquiries** - Investigation Details
```sql
- id: CHAR(36) PRIMARY KEY
- complaint_id: CHAR(36) NOT NULL (FK)
- inquiry_start_date: DATE NOT NULL
- scheduled_completion_date: DATE NOT NULL
- findings: ENUM(substantiated, not_substantiated, partially_substantiated)
- investigation_period_from: DATE
- investigation_period_to: DATE
```

#### 5. **audit_logs** - Security Audit Trail
```sql
- id: CHAR(36) PRIMARY KEY
- user_id: CHAR(36)
- action_type: VARCHAR(100) NOT NULL
- table_name: VARCHAR(100) NOT NULL
- record_id: CHAR(36)
- old_value: JSON
- new_value: JSON
- timestamp: TIMESTAMP NOT NULL
- ip_address: VARCHAR(45)
- is_sensitive_data: BOOLEAN DEFAULT FALSE
```

**Indexes:**
- idx_audit_logs_user (user_id)
- idx_audit_logs_timestamp (timestamp)
- idx_audit_logs_composite (user_id, table_name, timestamp)

### Views

#### v_active_complaints_sla
Provides SLA tracking for active complaints with automated status calculation.

#### v_icc_compliance
Monitors ICC committee composition compliance with statutory requirements.

#### v_annual_report_summary
Aggregates complaint statistics for annual reporting.

## Security Measures

### 1. Authentication & Authorization

**Password Security:**
- Passwords hashed using bcrypt with 12 salt rounds
- Automatic account locking after 5 failed login attempts
- 30-minute lockout period for failed login attempts
- Two-factor authentication support

**Implementation:**
```typescript
// Password hashing
const passwordHash = await mysql.hashPassword(password);

// Password verification with brute force protection
const user = await repository.verifyUserPassword(email, password);
```

### 2. SQL Injection Prevention

**Parameterized Queries:**
All queries use parameterized statements (prepared statements):
```typescript
// CORRECT - Parameterized
await mysql.execute(
  'SELECT * FROM users WHERE email = ?',
  [email]
);

// NEVER DO THIS - Direct concatenation
// await mysql.execute('SELECT * FROM users WHERE email = "' + email + '"');
```

### 3. Input Validation & Sanitization

**Database Level:**
- CHECK constraints on critical fields
- ENUM types for restricted values
- Foreign key constraints for referential integrity

**Application Level:**
- Type checking with TypeScript
- Length validation
- Format validation

### 4. Data Encryption

**Sensitive Data:**
- Personal details encrypted at rest (encrypted_personal_details field)
- Password hashes using bcrypt (one-way encryption)
- Support for SSL/TLS connections to database

### 5. Audit Logging

All sensitive operations are logged:
```typescript
await repository.addAuditLog({
  user_id: userId,
  action_type: 'complaint_updated',
  table_name: 'complaints',
  record_id: complaintId,
  old_value: { status: 'submitted' },
  new_value: { status: 'acknowledged' },
  is_sensitive_data: true,
  ip_address: request.ip,
  user_agent: request.headers['user-agent']
});
```

### 6. Rate Limiting

**Connection Pool Limits:**
- Maximum connections: 100 (configurable)
- Queue limit: Prevents resource exhaustion
- Connection timeout: 10 seconds

### 7. Principle of Least Privilege

**Recommended MySQL User Permissions:**
```sql
CREATE USER 'posh_app'@'localhost' IDENTIFIED BY 'strong_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON posh_compliance.* TO 'posh_app'@'localhost';
-- Do NOT grant DROP, ALTER, or admin privileges
FLUSH PRIVILEGES;
```

## Performance Optimization

### 1. Connection Pooling

**Configuration:**
```typescript
{
  connectionLimit: 100,        // Maximum concurrent connections
  queueLimit: 0,               // Unlimited queue
  waitForConnections: true,    // Wait for available connection
  enableKeepAlive: true,       // TCP keep-alive
  keepAliveInitialDelay: 10000 // 10 seconds
}
```

**Benefits:**
- Reuses database connections
- Reduces connection overhead
- Handles high concurrent load

### 2. Indexing Strategy

**Primary Keys:**
- All tables use UUID primary keys
- B-tree indexes for fast lookups

**Composite Indexes:**
```sql
-- Optimizes common query patterns
INDEX idx_complaints_composite (organization_id, status, filing_date)
```

**Full-Text Search:**
```sql
-- Fast text searching in complaints
FULLTEXT INDEX idx_complaints_search (description, incident_location, respondent_name)
```

### 3. Query Optimization

**Efficient Pagination:**
```typescript
const result = await mysql.query(
  `SELECT * FROM complaints
   WHERE organization_id = ?
   ORDER BY filing_date DESC
   LIMIT ? OFFSET ?`,
  [orgId, limit, offset]
);
```

**Avoiding N+1 Queries:**
- Use JOINs for related data
- Batch operations for bulk inserts
- Transactions for multiple operations

### 4. Batch Operations

```typescript
// Insert multiple records efficiently
await mysql.batchInsert(
  'complaints',
  ['column1', 'column2', 'column3'],
  [
    [value1, value2, value3],
    [value4, value5, value6],
    // ... more rows
  ],
  1000 // batch size
);
```

### 5. Transaction Management

```typescript
// Ensures data consistency
const result = await mysql.transaction(async (conn) => {
  await conn.execute('INSERT INTO complaints ...', params);
  await conn.execute('INSERT INTO complaint_timeline ...', params);
  return { success: true };
});
```

### 6. Query Caching

MySQL query cache is enabled for frequently accessed data:
- Organization details
- ICC committee information
- Lookup tables

### 7. Database Configuration

**Recommended MySQL Settings:**
```ini
[mysqld]
# Buffer Pool (70-80% of available RAM)
innodb_buffer_pool_size = 2G

# Connection Settings
max_connections = 200
wait_timeout = 600

# Query Cache
query_cache_type = 1
query_cache_size = 128M

# Logging
slow_query_log = 1
long_query_time = 2

# InnoDB Settings
innodb_flush_log_at_trx_commit = 2
innodb_log_buffer_size = 16M
```

## CRUD Operations

### Create Operations

#### Create User
```typescript
const user = await repository.createUser({
  email: 'user@example.com',
  password: 'SecurePassword123!',
  name: 'John Doe',
  role: 'employee',
  department: 'Engineering'
});
```

#### Create Complaint
```typescript
const complaint = await repository.createComplaint({
  complaint_id: 'POSH/HYD/2024/0001',
  organization_id: orgId,
  filing_date: new Date(),
  filing_mode: 'online',
  is_anonymous: false,
  incident_date: new Date('2024-01-15'),
  incident_location: 'Office Building A',
  harassment_type: 'sexually_coloured_remarks',
  is_repeat_incident: false,
  respondent_name: 'John Smith',
  witness_details: [],
  description: 'Detailed description of the incident...',
  status: 'submitted',
  conciliation_opted: false,
  is_false_complaint: false,
  severity: 'major'
});
```

### Read Operations

#### Get Single Record
```typescript
const complaint = await repository.getComplaint(complaintId);
const user = await repository.getUserByEmail('user@example.com');
```

#### List with Filters
```typescript
const { complaints, total } = await repository.listComplaints({
  organization_id: orgId,
  status: 'submitted',
  severity: 'severe',
  from_date: new Date('2024-01-01'),
  to_date: new Date('2024-12-31'),
  limit: 50,
  offset: 0
});
```

#### Complex Queries
```typescript
// Get complaints with SLA tracking
const slaComplaints = await repository.getActiveSLAComplaints(orgId);

// Get new unacknowledged complaints
const newComplaints = await repository.getNewComplaints();
```

### Update Operations

#### Update Complaint
```typescript
const updated = await repository.updateComplaint(
  complaintId,
  {
    status: 'acknowledged',
    acknowledgment_date: new Date(),
    severity: 'severe'
  },
  userId // for audit logging
);
```

#### Update Inquiry
```typescript
const inquiry = await repository.updateInquiry(
  complaintId,
  {
    findings: 'substantiated',
    inquiry_report_submitted_date: new Date(),
    recommendations: 'Disciplinary action recommended'
  },
  userId
);
```

### Delete Operations

**Soft Deletes:**
Most tables use soft deletes (deleted_at timestamp) for audit trail:
```typescript
await mysql.execute(
  'UPDATE organizations SET deleted_at = NOW() WHERE id = ?',
  [orgId]
);
```

**Hard Deletes:**
Only used for data cleanup with proper cascade rules.

## Migration & Setup

### Initial Setup

1. **Install Dependencies:**
```bash
bun install mysql2 bcryptjs dotenv
```

2. **Create Database:**
```sql
CREATE DATABASE posh_compliance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Create MySQL User:**
```sql
CREATE USER 'posh_app'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON posh_compliance.* TO 'posh_app'@'localhost';
FLUSH PRIVILEGES;
```

4. **Configure Environment:**
Create `.env` file:
```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=posh_app
MYSQL_PASSWORD=your_secure_password
MYSQL_DATABASE=posh_compliance
MYSQL_CONNECTION_LIMIT=100
MYSQL_SSL=false
```

5. **Run Migrations:**
```bash
# Fresh installation (drop, create, seed)
bun backend/db/migrate.ts fresh

# Only run migrations
bun backend/db/migrate.ts migrate

# Only seed data
bun backend/db/migrate.ts seed

# Reset database (drop all tables)
bun backend/db/migrate.ts reset
```

### Migration Commands

```bash
# Run all migrations
bun backend/db/migrate.ts migrate

# Seed sample data
bun backend/db/migrate.ts seed

# Reset database
bun backend/db/migrate.ts reset

# Fresh install (reset + migrate + seed)
bun backend/db/migrate.ts fresh
```

## Connection Management

### Initialization

```typescript
import { initializeDatabase } from './db/client';

// Initialize on app startup
await initializeDatabase();
```

### Health Checks

```typescript
import { getMySQL } from './db/mysql-client';

const mysql = getMySQL();
const isHealthy = await mysql.healthCheck();
console.log('Database healthy:', isHealthy);
```

### Pool Statistics

```typescript
const stats = await mysql.getPoolStats();
console.log('Active connections:', stats.activeConnections);
console.log('Idle connections:', stats.idleConnections);
console.log('Total connections:', stats.totalConnections);
console.log('Queue length:', stats.queueLength);
```

### Graceful Shutdown

```typescript
import { closeDatabase } from './db/client';

process.on('SIGTERM', async () => {
  await closeDatabase();
  process.exit(0);
});
```

## Error Handling

### Database Errors

```typescript
try {
  await repository.createComplaint(data);
} catch (error: any) {
  if (error.code === 'ER_DUP_ENTRY') {
    console.error('Duplicate entry:', error.message);
  } else if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    console.error('Foreign key violation:', error.message);
  } else if (error.code === 'ER_DATA_TOO_LONG') {
    console.error('Data exceeds column length:', error.message);
  } else {
    console.error('Database error:', error);
  }
}
```

### Connection Errors

```typescript
try {
  await initializeDatabase();
} catch (error: any) {
  if (error.code === 'ECONNREFUSED') {
    console.error('Cannot connect to MySQL server');
  } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('Invalid credentials');
  } else if (error.code === 'ER_BAD_DB_ERROR') {
    console.error('Database does not exist');
  }
}
```

### Transaction Rollback

```typescript
const result = await mysql.transaction(async (conn) => {
  try {
    await conn.execute('INSERT INTO ...');
    await conn.execute('UPDATE ...');
    return { success: true };
  } catch (error) {
    // Transaction automatically rolled back
    throw error;
  }
});
```

## Best Practices

### 1. Always Use Parameterized Queries
```typescript
// GOOD
await mysql.execute('SELECT * FROM users WHERE id = ?', [userId]);

// BAD
await mysql.execute(`SELECT * FROM users WHERE id = '${userId}'`);
```

### 2. Use Transactions for Related Operations
```typescript
await mysql.transaction(async (conn) => {
  await conn.execute('INSERT INTO complaints ...');
  await conn.execute('INSERT INTO complaint_timeline ...');
});
```

### 3. Implement Proper Error Handling
```typescript
try {
  await repository.createComplaint(data);
} catch (error) {
  logger.error('Failed to create complaint:', error);
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Failed to create complaint'
  });
}
```

### 4. Log Sensitive Operations
```typescript
await repository.addAuditLog({
  user_id: userId,
  action_type: 'complaint_viewed',
  table_name: 'complaints',
  record_id: complaintId,
  is_sensitive_data: true
});
```

### 5. Use Indexes Wisely
- Index foreign keys
- Index frequently queried columns
- Use composite indexes for common query patterns
- Monitor index usage with EXPLAIN queries

### 6. Optimize Queries
```typescript
// GOOD - Single query with pagination
const complaints = await repository.listComplaints({
  organization_id: orgId,
  limit: 50,
  offset: 0
});

// BAD - Fetching all records
const allComplaints = await mysql.query('SELECT * FROM complaints');
```

### 7. Close Connections Properly
```typescript
process.on('SIGINT', async () => {
  await closeDatabase();
  process.exit(0);
});
```

### 8. Monitor Performance
- Regular EXPLAIN analysis
- Slow query log monitoring
- Connection pool statistics
- Query execution time tracking

### 9. Backup Strategy
```bash
# Daily backups
mysqldump -u posh_app -p posh_compliance > backup_$(date +%Y%m%d).sql

# Point-in-time recovery
mysqlbinlog --start-datetime="2024-01-01 00:00:00" \
            --stop-datetime="2024-01-01 23:59:59" \
            mysql-bin.000001 | mysql -u posh_app -p posh_compliance
```

### 10. Security Checklist
- ✅ Use parameterized queries
- ✅ Hash passwords with bcrypt
- ✅ Implement audit logging
- ✅ Enable SSL/TLS connections
- ✅ Apply principle of least privilege
- ✅ Regular security updates
- ✅ Monitor failed login attempts
- ✅ Implement rate limiting
- ✅ Validate all inputs
- ✅ Use environment variables for credentials

## Monitoring & Maintenance

### Performance Monitoring

```sql
-- Check slow queries
SELECT * FROM mysql.slow_log ORDER BY query_time DESC LIMIT 10;

-- Check table sizes
SELECT 
  table_name,
  round(((data_length + index_length) / 1024 / 1024), 2) as size_mb
FROM information_schema.TABLES
WHERE table_schema = 'posh_compliance'
ORDER BY size_mb DESC;

-- Check index usage
SELECT * FROM sys.schema_unused_indexes
WHERE object_schema = 'posh_compliance';
```

### Regular Maintenance

```sql
-- Optimize tables
OPTIMIZE TABLE complaints;
OPTIMIZE TABLE audit_logs;

-- Analyze tables for query optimization
ANALYZE TABLE complaints;

-- Check for corruption
CHECK TABLE complaints;

-- Repair if needed
REPAIR TABLE complaints;
```

## Troubleshooting

### Common Issues

**Connection Pool Exhausted:**
- Increase connection limit
- Check for connection leaks
- Implement connection timeout

**Slow Queries:**
- Add appropriate indexes
- Optimize query structure
- Use EXPLAIN to analyze

**Lock Timeouts:**
- Reduce transaction duration
- Use appropriate isolation levels
- Implement retry logic

**Disk Space:**
- Archive old audit logs
- Implement data retention policy
- Monitor disk usage

## Support & Resources

- MySQL Documentation: https://dev.mysql.com/doc/
- mysql2 Package: https://github.com/sidorares/node-mysql2
- Performance Tuning: https://dev.mysql.com/doc/refman/8.0/en/optimization.html
- Security Best Practices: https://dev.mysql.com/doc/refman/8.0/en/security.html
