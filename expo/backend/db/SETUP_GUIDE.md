# MySQL Database Setup Guide

This guide will walk you through setting up the MySQL database for the POSH Compliance Management System.

## Prerequisites

- MySQL 8.0 or higher installed
- Node.js/Bun runtime
- Access to MySQL server with admin privileges

## Step 1: Install MySQL

### On Ubuntu/Debian:
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### On macOS (using Homebrew):
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

### On Windows:
Download and install from: https://dev.mysql.com/downloads/mysql/

## Step 2: Create Database and User

1. **Login to MySQL as root:**
```bash
mysql -u root -p
```

2. **Create the database:**
```sql
CREATE DATABASE posh_compliance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Create application user:**
```sql
CREATE USER 'posh_app'@'localhost' IDENTIFIED BY 'your_secure_password';
```

4. **Grant privileges:**
```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON posh_compliance.* TO 'posh_app'@'localhost';
FLUSH PRIVILEGES;
```

5. **Verify user creation:**
```sql
SELECT User, Host FROM mysql.user WHERE User = 'posh_app';
EXIT;
```

## Step 3: Configure Application

1. **Copy environment template:**
```bash
cp .env.example .env
```

2. **Edit .env file:**
```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=posh_app
MYSQL_PASSWORD=your_secure_password
MYSQL_DATABASE=posh_compliance
MYSQL_CONNECTION_LIMIT=100
MYSQL_SSL=false
```

3. **Update connection limit based on your server:**
- Small server (< 2GB RAM): 50
- Medium server (2-4GB RAM): 100
- Large server (> 4GB RAM): 200

## Step 4: Run Database Migration

1. **Fresh installation (recommended for first time):**
```bash
bun backend/db/migrate.ts fresh
```

This will:
- Drop all existing tables (if any)
- Create all tables with proper schema
- Insert sample data for testing

2. **Or run steps individually:**
```bash
# Run migrations only
bun backend/db/migrate.ts migrate

# Seed sample data
bun backend/db/migrate.ts seed

# Reset database (drop all tables)
bun backend/db/migrate.ts reset
```

## Step 5: Verify Installation

1. **Check database connection:**
```bash
mysql -u posh_app -p posh_compliance
```

2. **List all tables:**
```sql
SHOW TABLES;
```

You should see:
```
+---------------------------+
| Tables_in_posh_compliance |
+---------------------------+
| actions_taken             |
| aggrieved_women          |
| annual_reports           |
| audit_logs               |
| awareness_programs       |
| complaints               |
| complaint_timeline       |
| conciliation            |
| evidence_files          |
| false_complaint_actions |
| icc_committees          |
| icc_members             |
| inquiries               |
| interim_relief          |
| organizations           |
| policy_displays         |
| users                   |
+---------------------------+
```

3. **Check table structure:**
```sql
DESCRIBE complaints;
DESCRIBE users;
```

4. **Verify indexes:**
```sql
SHOW INDEX FROM complaints;
SHOW INDEX FROM users;
```

## Step 6: Test Application Connection

1. **Start your application:**
```bash
bun start
```

2. **Check logs for successful connection:**
```
[MySQL] Connection pool established successfully
[MySQL] Pool size: 100
[Database] MySQL connection initialized successfully
[Database] Health check passed ✓
```

## Performance Tuning (Optional)

### For Production Servers

1. **Edit MySQL configuration:**
```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

2. **Add/modify these settings:**
```ini
[mysqld]
# InnoDB Buffer Pool (set to 70-80% of available RAM)
innodb_buffer_pool_size = 2G

# Connection Settings
max_connections = 200
wait_timeout = 600
interactive_timeout = 600

# Query Cache
query_cache_type = 1
query_cache_size = 128M
query_cache_limit = 2M

# InnoDB Settings
innodb_flush_log_at_trx_commit = 2
innodb_log_buffer_size = 16M
innodb_log_file_size = 256M

# Thread Cache
thread_cache_size = 50

# Slow Query Log
slow_query_log = 1
long_query_time = 2
slow_query_log_file = /var/log/mysql/slow-query.log
```

3. **Restart MySQL:**
```bash
sudo systemctl restart mysql
```

## Security Hardening

### 1. Change Default Password
```sql
ALTER USER 'posh_app'@'localhost' IDENTIFIED BY 'NewStrongPassword123!@#';
FLUSH PRIVILEGES;
```

### 2. Enable SSL/TLS (Production)

1. **Generate SSL certificates:**
```bash
mysql_ssl_rsa_setup --datadir=/var/lib/mysql
```

2. **Update .env:**
```env
MYSQL_SSL=true
```

3. **Verify SSL:**
```sql
SHOW VARIABLES LIKE '%ssl%';
```

### 3. Restrict Network Access

**Edit MySQL config:**
```ini
[mysqld]
bind-address = 127.0.0.1  # Only local connections
```

**Or for specific network:**
```ini
bind-address = 10.0.0.5  # Only from this network
```

### 4. Regular Backups

**Create backup script:**
```bash
#!/bin/bash
BACKUP_DIR="/var/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u posh_app -p posh_compliance > "$BACKUP_DIR/posh_backup_$DATE.sql"
gzip "$BACKUP_DIR/posh_backup_$DATE.sql"
# Keep only last 30 days
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +30 -delete
```

**Add to crontab (daily at 2 AM):**
```bash
0 2 * * * /path/to/backup_script.sh
```

## Monitoring

### 1. Check Connection Status
```sql
SHOW PROCESSLIST;
SHOW STATUS LIKE 'Threads_connected';
SHOW STATUS LIKE 'Max_used_connections';
```

### 2. Monitor Slow Queries
```bash
tail -f /var/log/mysql/slow-query.log
```

### 3. Check Table Sizes
```sql
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.TABLES
WHERE table_schema = 'posh_compliance'
ORDER BY size_mb DESC;
```

### 4. Monitor Buffer Pool Usage
```sql
SHOW STATUS LIKE 'Innodb_buffer_pool_%';
```

## Troubleshooting

### Cannot Connect to MySQL

**Error: Can't connect to local MySQL server**
```bash
# Check if MySQL is running
sudo systemctl status mysql

# Start MySQL if not running
sudo systemctl start mysql
```

**Error: Access denied for user**
```bash
# Reset password
sudo mysql
ALTER USER 'posh_app'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
EXIT;
```

### Connection Pool Exhausted

**Symptoms:**
- Application hanging
- "Too many connections" errors

**Solutions:**
1. Increase max_connections in MySQL config
2. Increase MYSQL_CONNECTION_LIMIT in .env
3. Check for connection leaks in application code

### Slow Queries

**Identify slow queries:**
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Check slow queries
SELECT * FROM mysql.slow_log;
```

**Optimize:**
1. Add indexes to frequently queried columns
2. Use EXPLAIN to analyze query execution
3. Optimize table structure

### Disk Space Issues

**Check disk usage:**
```bash
df -h
du -sh /var/lib/mysql/
```

**Clean up:**
```sql
-- Truncate audit logs older than 90 days
DELETE FROM audit_logs WHERE timestamp < DATE_SUB(NOW(), INTERVAL 90 DAY);
OPTIMIZE TABLE audit_logs;
```

## Maintenance Tasks

### Daily
- Monitor application logs
- Check connection pool usage
- Review error logs

### Weekly
- Review slow query log
- Check table sizes
- Verify backups

### Monthly
- Optimize tables
- Update statistics
- Review and archive old data
- Security audit

## Migration from Development to Production

1. **Backup development database:**
```bash
mysqldump -u posh_app -p posh_compliance > dev_backup.sql
```

2. **Create production database:**
```bash
mysql -u root -p
CREATE DATABASE posh_compliance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

3. **Import schema only:**
```bash
mysql -u posh_app -p posh_compliance < backend/db/mysql-schema.sql
```

4. **Do NOT import development data**
- Production should start fresh
- Only migrate necessary reference data

5. **Update production .env:**
```env
NODE_ENV=production
MYSQL_SSL=true
MYSQL_HOST=production-host
MYSQL_CONNECTION_LIMIT=200
```

## Support

If you encounter issues not covered in this guide:

1. Check the main documentation: `backend/db/MYSQL_DATABASE_DOCUMENTATION.md`
2. Review application logs
3. Check MySQL error log: `/var/log/mysql/error.log`
4. Verify environment configuration

## Quick Reference

### Common Commands

```bash
# Migration
bun backend/db/migrate.ts fresh    # Fresh install
bun backend/db/migrate.ts migrate  # Run migrations
bun backend/db/migrate.ts seed     # Seed data
bun backend/db/migrate.ts reset    # Reset database

# MySQL
mysql -u posh_app -p posh_compliance              # Connect
mysqldump -u posh_app -p posh_compliance > backup.sql  # Backup
mysql -u posh_app -p posh_compliance < backup.sql      # Restore
```

### Default Credentials (Change in Production!)
- **Database**: posh_compliance
- **Username**: posh_app
- **Password**: (set during setup)

### Important Files
- Schema: `backend/db/mysql-schema.sql`
- Migration: `backend/db/migrate.ts`
- Client: `backend/db/mysql-client.ts`
- Repository: `backend/db/mysql-repository.ts`
- Environment: `.env`
