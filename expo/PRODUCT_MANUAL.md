# EthicsShield - Product Manual

## Document Information
- **Product**: EthicsShield - POSH & Workplace Safety Compliance Platform
- **Version**: 1.0
- **Last Updated**: January 2025
- **Audience**: System Administrators, IT Teams, Operations, Product Managers
- **Document Type**: Technical Product Manual

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [System Requirements](#2-system-requirements)
3. [Installation & Setup](#3-installation--setup)
4. [Configuration](#4-configuration)
5. [Administration](#5-administration)
6. [Operations & Maintenance](#6-operations--maintenance)
7. [Backup & Recovery](#7-backup--recovery)
8. [Security Management](#8-security-management)
9. [Monitoring & Troubleshooting](#9-monitoring--troubleshooting)
10. [API Reference](#10-api-reference)
11. [Database Management](#11-database-management)
12. [Integrations](#12-integrations)
13. [Compliance & Reporting](#13-compliance--reporting)
14. [Performance Tuning](#14-performance-tuning)
15. [Disaster Recovery](#15-disaster-recovery)

---

## 1. Product Overview

### What is EthicsShield?

EthicsShield is an enterprise-grade, cross-platform mobile and web application designed to ensure 100% compliance with India's **Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013** (POSH Act) and **Workplace Safety Standards (OSHA-aligned)**. The platform provides end-to-end case management for POSH complaints and safety incidents, statutory compliance tracking, investigation workflows, safety analytics (TRIR, LTIR, DART), and multi-stakeholder dashboards.

### Key Capabilities

**For Complainants/Employees:**
- Anonymous and identified complaint filing for POSH
- Safety incident reporting with 20 OSHA-aligned categories
- Multi-lingual support (English, Hindi, Telugu)
- Secure evidence upload with 256-bit encryption (photos, videos)
- Real-time case tracking
- Secure communication with ICC and Safety Managers
- Dual training system (POSH + Safety certification)

**For ICC & Administrators:**
- Unified incident management (POSH + Safety)
- Complete case management lifecycle
- Investigation report builder
- Safety incident investigation workflow with SME assignment
- SLA tracking (7-day acknowledgment, 90-day inquiry, 60-day action)
- Statutory compliance automation
- Safety analytics dashboard with TRIR, LTIR, DART
- Root cause analysis and corrective action tracking
- Audit trail and reporting

**For Executives:**
- CEO, CHRO, Legal, and Safety Manager dashboards
- Real-time compliance metrics (POSH + Safety)
- Safety performance metrics (TRIR, LTIR, DART)
- Risk assessment and analytics
- Leading and lagging indicator tracking
- Annual report generation (POSH + Safety compliance)
- Department-level safety performance

### Technical Specifications

**Frontend:**
- Framework: React Native v0.79.1 with Expo v53
- Platforms: iOS, Android, Web
- Language: TypeScript v5.8.3
- State Management: React Query + Context API
- Routing: Expo Router v5 (file-based)

**Backend:**
- Runtime: Node.js v20+
- Framework: Hono v4.10.1
- API: tRPC v11.6.0 (type-safe RPC)
- Language: TypeScript v5.8.3

**Database:**
- Primary: PostgreSQL v15+ (with MySQL compatibility layer)
- Caching: Redis v7+ (optional)
- Storage: AWS S3 / Google Cloud Storage for evidence files

**Infrastructure:**
- Containerization: Docker
- Orchestration: Kubernetes (optional)
- CDN: CloudFlare
- Load Balancer: AWS ALB / GCP Load Balancer

---

## 2. System Requirements

### Server Requirements

**Minimum (Development/Small Deployment):**
- CPU: 2 cores
- RAM: 4 GB
- Storage: 50 GB SSD
- Network: 100 Mbps
- OS: Ubuntu 22.04 LTS or equivalent

**Recommended (Production):**
- CPU: 8 cores
- RAM: 16 GB
- Storage: 500 GB SSD (with auto-scaling)
- Network: 1 Gbps
- OS: Ubuntu 22.04 LTS or equivalent

**High Availability Setup:**
- Load Balancer: 2 instances
- Application Servers: 3+ instances
- Database: Primary + 2 replicas
- Redis: 3-node cluster
- Total: Minimum 8 servers

### Database Requirements

**PostgreSQL:**
- Version: 15 or higher
- Storage: 100 GB minimum (scales with data)
- Memory: 4 GB minimum (8 GB recommended)
- Extensions: uuid-ossp, pg_trgm, pgcrypto

**Redis (Optional but Recommended):**
- Version: 7 or higher
- Memory: 2 GB minimum
- Persistence: RDB + AOF

### Client Requirements

**Web Browsers:**
- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+

**Mobile Devices:**
- iOS: 13.0 or higher (iPhone 6s and newer)
- Android: 8.0 (Oreo) or higher
- Tablet support: Yes

**Network:**
- Minimum: 3G connection
- Recommended: 4G/WiFi
- Bandwidth: 1 Mbps minimum

---

## 3. Installation & Setup

### Pre-Installation Checklist

- [ ] Server provisioned with OS installed
- [ ] PostgreSQL 15+ installed
- [ ] Redis 7+ installed (optional)
- [ ] Node.js 20+ installed
- [ ] Bun runtime installed
- [ ] Domain name configured
- [ ] SSL certificate obtained
- [ ] Email service (SendGrid/AWS SES) account created
- [ ] SMS service (Twilio) account created
- [ ] Object storage (S3/GCS) bucket created
- [ ] Firewall rules configured

### Quick Start (Development)

#### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/ethicsshield.git
cd ethicsshield
```

#### Step 2: Install Dependencies

```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

#### Step 3: Setup Database

```bash
# Create database
createdb ethicsshield_dev

# Run schema
psql ethicsshield_dev < backend/db/schema.sql

# (Optional) Load sample data
psql ethicsshield_dev < backend/db/mock-data.sql
```

#### Step 4: Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your settings
nano .env
```

Required environment variables:

```env
# Database
DATABASE_URL=postgresql://localhost:5432/ethicsshield_dev

# JWT Secret
JWT_SECRET=your-very-long-random-secret-key

# Server
PORT=3000
NODE_ENV=development

# (Optional) Redis
REDIS_URL=redis://localhost:6379

# (Optional) File Storage
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=ethicsshield-dev

# (Optional) Email
SENDGRID_API_KEY=your-sendgrid-key
EMAIL_FROM=noreply@ethicsshield.com

# (Optional) SMS
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
```

#### Step 5: Start Development Server

```bash
# Start backend
bun run start

# In another terminal, start mobile app
bun run start-web
```

Access the application:
- Web: http://localhost:8081
- Mobile: Scan QR code with Expo Go app

### Production Installation

#### Using Docker Compose

```bash
# Clone repository
git clone https://github.com/your-org/ethicsshield.git
cd ethicsshield

# Create production .env
cp .env.production.example .env.production
nano .env.production

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f app
```

#### Manual Installation

**1. Install Node.js and Bun:**

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Bun
curl -fsSL https://bun.sh/install | bash
```

**2. Install PostgreSQL:**

```bash
sudo apt-get update
sudo apt-get install postgresql-15 postgresql-contrib-15

# Create database and user
sudo -u postgres psql
CREATE DATABASE ethicsshield;
CREATE USER ethicsshield_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE ethicsshield TO ethicsshield_user;
\q
```

**3. Install Redis:**

```bash
sudo apt-get install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

**4. Clone and Build Application:**

```bash
cd /var/www
git clone https://github.com/your-org/ethicsshield.git
cd ethicsshield

bun install --production
bun run build
```

**5. Setup Systemd Service:**

```bash
sudo nano /etc/systemd/system/ethicsshield.service
```

```ini
[Unit]
Description=EthicsShield Application
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/ethicsshield
Environment="NODE_ENV=production"
EnvironmentFile=/var/www/ethicsshield/.env.production
ExecStart=/usr/bin/node dist/server.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable ethicsshield
sudo systemctl start ethicsshield
sudo systemctl status ethicsshield
```

**6. Setup Nginx Reverse Proxy:**

```bash
sudo nano /etc/nginx/sites-available/ethicsshield
```

```nginx
upstream ethicsshield {
    server localhost:3000;
}

server {
    listen 80;
    server_name ethicsshield.example.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ethicsshield.example.com;
    
    ssl_certificate /etc/letsencrypt/live/ethicsshield.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ethicsshield.example.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    client_max_body_size 20M;
    
    location / {
        proxy_pass http://ethicsshield;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/ethicsshield /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**7. Setup SSL with Let's Encrypt:**

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d ethicsshield.example.com
```

### Post-Installation

**1. Create Initial Admin User:**

```bash
# Access database
psql ethicsshield

-- Create admin user
INSERT INTO users (id, name, email, role, password_hash)
VALUES (
  uuid_generate_v4(),
  'System Admin',
  'admin@example.com',
  'admin',
  -- Use bcrypt to generate hash
  '$2b$10$...'
);
```

**2. Verify Installation:**

```bash
# Check application status
curl https://ethicsshield.example.com/health

# Expected response:
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:00:00.000Z",
  "checks": [
    { "service": "database", "status": "ok" },
    { "service": "redis", "status": "ok" },
    { "service": "storage", "status": "ok" }
  ]
}
```

**3. Run Database Migrations:**

```bash
bun run migrate
```

**4. Setup Cron Jobs:**

```bash
crontab -e
```

```cron
# Daily backup at 2 AM
0 2 * * * /var/www/ethicsshield/scripts/backup.sh

# Check SLA compliance hourly
0 * * * * /var/www/ethicsshield/scripts/check-sla.sh

# Generate alerts every 4 hours
0 */4 * * * /var/www/ethicsshield/scripts/generate-alerts.sh

# Monthly report generation (1st of month at 3 AM)
0 3 1 * * /var/www/ethicsshield/scripts/monthly-report.sh
```

---

## 4. Configuration

### Environment Variables

**Core Configuration:**

```env
# Application
NODE_ENV=production|development|staging
PORT=3000
BASE_URL=https://ethicsshield.example.com
CORS_ORIGIN=https://ethicsshield.example.com

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/ethicsshield
DATABASE_POOL_SIZE=20
DATABASE_TIMEOUT=30000

# Redis (Cache)
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your-redis-password
CACHE_TTL=300

# JWT Authentication
JWT_SECRET=your-very-long-random-secret-key-minimum-32-characters
JWT_EXPIRY=24h
REFRESH_TOKEN_EXPIRY=7d

# File Upload
MAX_FILE_SIZE=10485760
MAX_FILES_PER_COMPLAINT=10
ALLOWED_FILE_TYPES=pdf,doc,docx,xls,xlsx,jpg,jpeg,png,mp4,mp3
```

**Third-Party Services:**

```env
# Email (SendGrid)
SENDGRID_API_KEY=SG.xxxxx
EMAIL_FROM=noreply@ethicsshield.com
EMAIL_FROM_NAME=EthicsShield

# Email (AWS SES) - Alternative
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=your-access-key
AWS_SES_SECRET_KEY=your-secret-key

# SMS (Twilio)
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# File Storage (AWS S3)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=ethicsshield-production
AWS_S3_ENCRYPTION=AES256

# File Storage (Google Cloud Storage) - Alternative
GCS_PROJECT_ID=your-project-id
GCS_BUCKET=ethicsshield-production
GCS_KEYFILE=/path/to/keyfile.json
```

**Monitoring & Logging:**

```env
# Sentry Error Tracking
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
SENTRY_ENVIRONMENT=production
SENTRY_TRACES_SAMPLE_RATE=0.1

# Log Level
LOG_LEVEL=info|debug|warn|error
LOG_FORMAT=json|pretty

# DataDog (Optional)
DD_API_KEY=your-datadog-api-key
DD_APP_KEY=your-datadog-app-key
DD_SITE=datadoghq.com
```

**Security:**

```env
# Encryption
ENCRYPTION_KEY=your-32-byte-encryption-key
ENCRYPTION_ALGORITHM=aes-256-gcm

# Rate Limiting
RATE_LIMIT_WINDOW=3600000
RATE_LIMIT_MAX_REQUESTS=1000

# CORS
CORS_ORIGIN=https://ethicsshield.example.com,https://app.ethicsshield.com
CORS_CREDENTIALS=true

# Session
SESSION_SECRET=your-session-secret
SESSION_TIMEOUT=86400000
```

### Feature Flags

```env
# Feature Toggles
FEATURE_SMS_NOTIFICATIONS=true
FEATURE_EMAIL_NOTIFICATIONS=true
FEATURE_FILE_ENCRYPTION=true
FEATURE_AUDIT_LOGGING=true
FEATURE_ADVANCED_ANALYTICS=false
FEATURE_AI_INSIGHTS=false
```

### Organization Configuration

```json
// config/organization.json
{
  "organization_id": "uuid",
  "name": "Acme Corporation",
  "registration_number": "U12345MH2010PTC123456",
  "total_employees": 500,
  "aggrieved_women_count": 200,
  "head_office": {
    "address": "123 Business Park, Mumbai",
    "district": "Mumbai",
    "state": "Maharashtra"
  },
  "district_officer": {
    "name": "District Officer Name",
    "contact": "+91 22 1234 5678",
    "email": "do@mumbai.gov.in"
  },
  "applicable_law": "ICC",
  "compliance": {
    "annual_report_due_date": "2025-03-31",
    "last_audit_date": "2024-12-15",
    "next_audit_date": "2025-06-15"
  },
  "branding": {
    "logo_url": "https://cdn.example.com/logo.png",
    "primary_color": "#007AFF",
    "secondary_color": "#34C759"
  }
}
```

---

## 5. Administration

### User Management

#### Creating Users

**Via Admin Panel:**

1. Login as admin at `/admin-login`
2. Navigate to **Users** → **Create User**
3. Fill in details:
   - Name
   - Email
   - Employee ID
   - Department
   - Designation
   - Role
   - Language Preference
4. Click **Create**
5. User receives welcome email with credentials

**Via API:**

```bash
curl -X POST https://ethicsshield.example.com/api/trpc/admin.users.create \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "employee_id": "EMP12345",
    "department": "Engineering",
    "designation": "Senior Engineer",
    "role": "employee",
    "preferred_language": "en"
  }'
```

**Via Database:**

```sql
INSERT INTO users (id, name, email, employee_id, department, designation, role, password_hash)
VALUES (
  uuid_generate_v4(),
  'John Doe',
  'john.doe@example.com',
  'EMP12345',
  'Engineering',
  'Senior Engineer',
  'employee',
  '$2b$10$...' -- bcrypt hash of password
);
```

#### User Roles

| Role | Permissions |
|------|-------------|
| **employee** | File complaints, view own complaints |
| **contractor** | File complaints (OTP-based login) |
| **admin** | Full system access, user management, view all cases |
| **icc_member** | View assigned cases, conduct investigations |
| **presiding_officer** | ICC member + report approval |
| **ceo** | Executive dashboard, high-level metrics |
| **chro** | HR dashboard, people analytics |
| **legal** | Compliance dashboard, risk management |

#### Deactivating Users

```bash
# Via API
curl -X PATCH https://ethicsshield.example.com/api/trpc/admin.users.update \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "uuid",
    "active": false
  }'
```

```sql
-- Via Database
UPDATE users SET active = FALSE, updated_at = NOW() WHERE id = 'uuid';
```

#### Resetting Passwords

```bash
# Send reset email
curl -X POST https://ethicsshield.example.com/api/trpc/auth.forgotPassword \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com"
  }'
```

### ICC Committee Management

#### Creating ICC

**Requirements:**
- Minimum 4 members
- At least 50% women
- 1 Presiding Officer (senior-level woman)
- At least 2 employee members
- 1 external member from NGO

**Steps:**

1. Navigate to **Admin** → **ICC Management** → **Create Committee**
2. Enter committee details:
   - Location name
   - Constitution date
   - Term end date (auto-calculated: +3 years)
3. Add members:
   - Select Presiding Officer (must be female, senior)
   - Add employee members (ensure 50% women)
   - Add external member
4. System validates composition
5. Click **Create**

**Validation Rules:**

```sql
-- Function to validate ICC composition
SELECT validate_icc_composition('icc-uuid');
-- Returns TRUE if valid, FALSE otherwise

-- Checks:
-- 1. Total members >= 4
-- 2. Female members >= 50%
-- 3. Exactly 1 presiding officer
-- 4. Presiding officer is female and senior
-- 5. At least 1 external member
```

#### Dynamic Committee Management During Investigation

**Add Committee Member:**

1. Open case details page
2. Navigate to **Committee** tab
3. Click **Add Member** button
4. System displays available users:
   - Filtered by role (presiding_officer, icc_member)
   - Filtered by gender for POSH compliance
   - Shows user details (name, department, gender)
5. Select user from dropdown
6. System validates new composition:
   - Checks minimum 4 members
   - Validates 50% women requirement
   - Ensures one presiding officer
   - Checks external member requirement
7. If validation fails:
   - Displays warning message with POSH Act rules
   - Option to **Override** with reason
   - Records override in audit log
8. Click **Add** to confirm
9. System updates inquiry_committee_members JSON
10. Records action in audit log

**Remove Committee Member:**

1. Open case details page
2. Navigate to **Committee** tab
3. Click **Remove** button next to member name
4. Confirm removal in dialog
5. System validates remaining composition
6. If validation fails, displays warning
7. Records removal with reason in audit log
8. Updates inquiry_committee_members JSON

**Validate Committee Composition:**

```bash
curl -X POST https://ethicsshield.example.com/api/trpc/admin.cases.validateCommittee \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "complaint_id": "uuid",
    "committee_members": ["user-uuid-1", "user-uuid-2", "user-uuid-3", "user-uuid-4"]
  }'

# Response:
{
  "isValid": true,
  "totalMembers": 4,
  "femaleMembers": 2,
  "hasPresidingOfficer": true,
  "hasExternalMember": true,
  "warnings": []
}
```

**Get Available Committee Members:**

```bash
curl -X GET https://ethicsshield.example.com/api/trpc/admin.cases.getAvailableCommitteeMembers?organization_id=uuid \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Response:
[
  {
    "id": "user-uuid-1",
    "name": "Jane Doe",
    "role": "presiding_officer",
    "gender": "female",
    "department": "HR",
    "is_senior_level": true
  },
  {
    "id": "user-uuid-2",
    "name": "John Smith",
    "role": "icc_member",
    "gender": "male",
    "department": "Legal"
  }
]
```

**API Endpoints:**
```
/api/trpc/admin.cases.addCommitteeMember
/api/trpc/admin.cases.removeCommitteeMember
/api/trpc/admin.cases.validateCommittee
/api/trpc/admin.cases.getAvailableCommitteeMembers
```

**Compliance Features:**
- Real-time validation of POSH Act requirements
- Warning messages for non-compliant committees
- Override capability with mandatory reason
- Audit trail for all committee changes
- Visual indicators (✅ Compliant, ⚠️ Non-compliant)
- Automatic calculation of gender ratios
- Role-based member filtering

#### ICC Term Management

**Expiration Alerts:**

- System sends alerts 90 days before term expiry
- Committee status changes to "reconstitution_pending" at expiry
- No new cases can be assigned to expired committee

**Reconstitution:**

1. Navigate to expired committee
2. Click **Reconstitute**
3. Create new committee (can reuse members if eligible)
4. Old committee marked as "inactive"
5. Active cases transferred to new committee

### Organization Settings

**General Settings:**

```json
{
  "organization_name": "Acme Corporation",
  "timezone": "Asia/Kolkata",
  "default_language": "en",
  "supported_languages": ["en", "hi", "te"],
  "fiscal_year_start": "04-01",
  "fiscal_year_end": "03-31"
}
```

**Notification Settings:**

```json
{
  "email_notifications": {
    "enabled": true,
    "templates": {
      "acknowledgment": "template-id-1",
      "status_update": "template-id-2",
      "action_taken": "template-id-3"
    }
  },
  "sms_notifications": {
    "enabled": true,
    "provider": "twilio",
    "send_otp": true,
    "send_critical_updates": true
  },
  "in_app_notifications": {
    "enabled": true,
    "show_badge": true,
    "sound_enabled": true
  }
}
```

**Security Settings:**

```json
{
  "password_policy": {
    "min_length": 8,
    "require_uppercase": true,
    "require_lowercase": true,
    "require_numbers": true,
    "require_special_chars": true,
    "expiry_days": 90
  },
  "session_timeout": 28800,
  "max_login_attempts": 5,
  "lockout_duration": 900,
  "two_factor_authentication": {
    "enabled": true,
    "required_for_roles": ["admin", "presiding_officer"]
  }
}
```

---

## 6. Operations & Maintenance

### Daily Operations

**Morning Checks:**

```bash
#!/bin/bash
# morning-check.sh

echo "=== EthicsShield Health Check ==="

# 1. Check application status
echo "1. Application Status:"
systemctl status ethicsshield

# 2. Check database connection
echo "2. Database Connection:"
psql -U ethicsshield_user -d ethicsshield -c "SELECT 1"

# 3. Check Redis
echo "3. Redis Status:"
redis-cli ping

# 4. Check disk space
echo "4. Disk Space:"
df -h | grep -E '^/dev/'

# 5. Check memory usage
echo "5. Memory Usage:"
free -h

# 6. Check recent errors
echo "6. Recent Errors (last 24 hours):"
journalctl -u ethicsshield --since "24 hours ago" | grep -i error | tail -20

# 7. Check SLA compliance
echo "7. SLA Compliance:"
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT 
    COUNT(*) FILTER (WHERE sla_status = 'acknowledgment_overdue') as overdue_acknowledgments,
    COUNT(*) FILTER (WHERE sla_status = 'inquiry_overdue') as overdue_inquiries,
    COUNT(*) FILTER (WHERE sla_status = 'action_pending') as pending_actions
  FROM v_active_complaints_sla;
"

echo "=== Check Complete ==="
```

**Run Daily:**

```bash
chmod +x /path/to/morning-check.sh
/path/to/morning-check.sh
```

### Weekly Maintenance

**Week tasks:**

1. **Review Logs:**
   ```bash
   # Check application logs
   tail -n 1000 /var/log/ethicsshield/app.log | grep -i error
   
   # Check nginx logs
   tail -n 1000 /var/log/nginx/error.log
   ```

2. **Database Maintenance:**
   ```sql
   -- Vacuum and analyze
   VACUUM ANALYZE;
   
   -- Reindex
   REINDEX DATABASE ethicsshield;
   
   -- Check table bloat
   SELECT schemaname, tablename, 
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
   FROM pg_tables 
   WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
   LIMIT 10;
   ```

3. **Clear Old Cache:**
   ```bash
   redis-cli FLUSHDB
   ```

4. **Review Audit Logs:**
   ```sql
   -- Suspicious login attempts
   SELECT user_id, action_type, COUNT(*) as attempts, ip_address
   FROM audit_logs
   WHERE action_type = 'login_failed' 
     AND timestamp > NOW() - INTERVAL '7 days'
   GROUP BY user_id, action_type, ip_address
   HAVING COUNT(*) > 5;
   ```

5. **Check Certificate Expiry:**
   ```bash
   certbot certificates
   ```

### Monthly Maintenance

1. **Security Updates:**
   ```bash
   apt-get update
   apt-get upgrade
   systemctl restart ethicsshield
   ```

2. **Backup Verification:**
   ```bash
   # Test restore from backup
   /path/to/test-restore.sh
   ```

3. **Performance Review:**
   - Review slow query logs
   - Analyze API response times
   - Check resource utilization trends

4. **User Access Review:**
   ```sql
   -- Inactive users (no login in 90 days)
   SELECT id, name, email, last_login_at
   FROM users
   WHERE last_login_at < NOW() - INTERVAL '90 days'
     AND active = TRUE;
   ```

5. **Compliance Report:**
   ```sql
   -- SLA compliance rate
   SELECT 
     COUNT(*) as total_cases,
     COUNT(*) FILTER (WHERE acknowledgment_date <= filing_date + INTERVAL '7 days') as on_time_acknowledgments,
     COUNT(*) FILTER (WHERE inquiry_end_date <= filing_date + INTERVAL '90 days') as on_time_inquiries,
     ROUND(100.0 * COUNT(*) FILTER (WHERE acknowledgment_date <= filing_date + INTERVAL '7 days') / COUNT(*), 2) as acknowledgment_compliance_rate,
     ROUND(100.0 * COUNT(*) FILTER (WHERE inquiry_end_date <= filing_date + INTERVAL '90 days') / COUNT(*), 2) as inquiry_compliance_rate
   FROM complaints
   WHERE filing_date >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
     AND filing_date < DATE_TRUNC('month', CURRENT_DATE);
   ```

### Log Management

**Log Rotation:**

```bash
# /etc/logrotate.d/ethicsshield
/var/log/ethicsshield/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 640 www-data www-data
    sharedscripts
    postrotate
        systemctl reload ethicsshield
    endscript
}
```

**Log Analysis:**

```bash
# Top errors
grep ERROR /var/log/ethicsshield/app.log | cut -d' ' -f5- | sort | uniq -c | sort -rn | head -10

# Slow queries
grep "duration.*[5-9][0-9][0-9][0-9]" /var/log/ethicsshield/app.log

# Failed login attempts
grep "login_failed" /var/log/ethicsshield/app.log | wc -l
```

---

## 7. Backup & Recovery

### Backup Strategy

**Automated Backups:**

```bash
#!/bin/bash
# /var/www/ethicsshield/scripts/backup.sh

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/backups/ethicsshield
S3_BUCKET=s3://ethicsshield-backups
RETENTION_DAYS=30

# 1. Database Backup
pg_dump -U ethicsshield_user ethicsshield | gzip > $BACKUP_DIR/db_$TIMESTAMP.sql.gz

# 2. Application Files Backup
tar -czf $BACKUP_DIR/app_$TIMESTAMP.tar.gz \
    /var/www/ethicsshield \
    --exclude='node_modules' \
    --exclude='dist'

# 3. Configuration Backup
tar -czf $BACKUP_DIR/config_$TIMESTAMP.tar.gz \
    /var/www/ethicsshield/.env.production \
    /etc/nginx/sites-available/ethicsshield \
    /etc/systemd/system/ethicsshield.service

# 4. Upload to S3
aws s3 sync $BACKUP_DIR/ $S3_BUCKET/daily/ --exclude "*" --include "*$TIMESTAMP*"

# 5. Clean up old backups
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

# 6. Verify backup
gunzip -t $BACKUP_DIR/db_$TIMESTAMP.sql.gz && echo "Database backup verified" || echo "Database backup failed"

# 7. Send notification
if [ $? -eq 0 ]; then
    echo "Backup completed successfully at $TIMESTAMP" | mail -s "EthicsShield Backup Success" admin@example.com
else
    echo "Backup failed at $TIMESTAMP" | mail -s "EthicsShield Backup FAILED" admin@example.com
fi
```

**Schedule:**

```cron
# Daily backup at 2 AM
0 2 * * * /var/www/ethicsshield/scripts/backup.sh

# Weekly full backup (Sunday at 3 AM)
0 3 * * 0 /var/www/ethicsshield/scripts/full-backup.sh

# Monthly backup (1st of month at 4 AM)
0 4 1 * * /var/www/ethicsshield/scripts/monthly-backup.sh
```

### Backup Types

**1. Full Backup:**
- Entire database dump
- Application code
- Configuration files
- Uploaded evidence files
- Frequency: Weekly

**2. Incremental Backup:**
- WAL (Write-Ahead Log) archiving
- Only changed data
- Frequency: Every 15 minutes

**3. Snapshot Backup:**
- PostgreSQL snapshot
- Redis dump
- Frequency: Every 6 hours

### Recovery Procedures

#### Scenario 1: Database Corruption

```bash
# Stop application
systemctl stop ethicsshield

# Restore from latest backup
gunzip -c /backups/ethicsshield/db_20250115_020000.sql.gz | psql -U ethicsshield_user ethicsshield

# Verify restore
psql -U ethicsshield_user -d ethicsshield -c "SELECT COUNT(*) FROM complaints;"

# Start application
systemctl start ethicsshield
```

#### Scenario 2: Complete Server Failure

```bash
# On new server:
# 1. Install dependencies (PostgreSQL, Node.js, etc.)
# 2. Restore application files
aws s3 sync s3://ethicsshield-backups/daily/ /backups/ethicsshield/

# 3. Extract latest backup
tar -xzf /backups/ethicsshield/app_20250115_020000.tar.gz -C /

# 4. Restore database
createdb ethicsshield
gunzip -c /backups/ethicsshield/db_20250115_020000.sql.gz | psql -U ethicsshield_user ethicsshield

# 5. Restore configuration
tar -xzf /backups/ethicsshield/config_20250115_020000.tar.gz -C /

# 6. Start services
systemctl start postgresql
systemctl start redis
systemctl start ethicsshield

# 7. Verify
curl https://ethicsshield.example.com/health
```

#### Scenario 3: Point-in-Time Recovery

```bash
# Restore to specific timestamp (e.g., 2025-01-15 14:30:00)

# 1. Restore from base backup
gunzip -c /backups/ethicsshield/db_20250115_020000.sql.gz | psql -U ethicsshield_user ethicsshield

# 2. Create recovery.conf
cat > /var/lib/postgresql/data/recovery.conf <<EOF
restore_command = 'cp /var/lib/postgresql/wal_archive/%f %p'
recovery_target_time = '2025-01-15 14:30:00'
recovery_target_action = 'promote'
EOF

# 3. Restart PostgreSQL
systemctl restart postgresql

# 4. PostgreSQL will replay WAL logs up to target time
# 5. Database will be promoted to master when target reached
```

### Backup Verification

**Monthly Restore Test:**

```bash
#!/bin/bash
# /var/www/ethicsshield/scripts/test-restore.sh

# Create test database
createdb ethicsshield_restore_test

# Restore latest backup
gunzip -c /backups/ethicsshield/db_$(ls -t /backups/ethicsshield/db_* | head -1) | \
  psql -U ethicsshield_user ethicsshield_restore_test

# Verify data
COUNT=$(psql -U ethicsshield_user -d ethicsshield_restore_test -tAc "SELECT COUNT(*) FROM complaints")

if [ "$COUNT" -gt 0 ]; then
    echo "Restore test PASSED: $COUNT complaints restored"
    dropdb ethicsshield_restore_test
    exit 0
else
    echo "Restore test FAILED: No data restored"
    exit 1
fi
```

---

## 8. Security Management

### SSL/TLS Management

**Renewing Certificates:**

```bash
# Auto-renewal is configured by certbot
# Manual renewal:
certbot renew --force-renewal

# Test renewal
certbot renew --dry-run
```

**Check Certificate Expiry:**

```bash
# Using certbot
certbot certificates

# Using openssl
echo | openssl s_client -servername ethicsshield.example.com \
  -connect ethicsshield.example.com:443 2>/dev/null | \
  openssl x509 -noout -dates
```

### Access Control

**Firewall Rules (ufw):**

```bash
# Allow SSH
ufw allow 22/tcp

# Allow HTTP and HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Allow PostgreSQL (only from app servers)
ufw allow from 10.0.1.0/24 to any port 5432

# Allow Redis (only from app servers)
ufw allow from 10.0.1.0/24 to any port 6379

# Enable firewall
ufw enable
ufw status verbose
```

**PostgreSQL Access Control:**

```bash
# Edit pg_hba.conf
sudo nano /etc/postgresql/15/main/pg_hba.conf
```

```conf
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             postgres                                peer
host    ethicsshield    ethicsshield_user   10.0.1.0/24         scram-sha-256
host    all             all             127.0.0.1/32            scram-sha-256
```

### Security Auditing

**Daily Security Scan:**

```bash
#!/bin/bash
# security-audit.sh

echo "=== Security Audit $(date) ==="

# 1. Check for failed login attempts
echo "1. Failed Login Attempts (last 24 hours):"
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT user_id, ip_address, COUNT(*) as attempts
  FROM audit_logs
  WHERE action_type = 'login_failed'
    AND timestamp > NOW() - INTERVAL '24 hours'
  GROUP BY user_id, ip_address
  HAVING COUNT(*) > 3
  ORDER BY attempts DESC;
"

# 2. Check for unauthorized access attempts
echo "2. Unauthorized Access Attempts:"
grep "403\|401" /var/log/nginx/access.log | tail -20

# 3. Check for suspicious file access
echo "3. Suspicious File Access:"
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT user_id, COUNT(*) as file_accesses
  FROM audit_logs
  WHERE action_type = 'file_accessed'
    AND timestamp > NOW() - INTERVAL '24 hours'
  GROUP BY user_id
  HAVING COUNT(*) > 100
  ORDER BY file_accesses DESC;
"

# 4. Check open ports
echo "4. Open Ports:"
netstat -tuln | grep LISTEN

# 5. Check for outdated packages
echo "5. Security Updates Available:"
apt list --upgradable 2>/dev/null | grep -i security

# 6. Check SSL certificate expiry
echo "6. SSL Certificate Expiry:"
certbot certificates | grep "Expiry Date"
```

### Incident Response

**Security Incident Procedure:**

1. **Detection:**
   - Alert from monitoring system
   - User report
   - Audit log anomaly

2. **Assessment:**
   ```bash
   # Check recent audit logs
   psql -U ethicsshield_user -d ethicsshield -c "
     SELECT * FROM audit_logs
     WHERE timestamp > NOW() - INTERVAL '1 hour'
     ORDER BY timestamp DESC
     LIMIT 100;
   "
   
   # Check access logs
   tail -n 1000 /var/log/nginx/access.log | grep -v "200"
   ```

3. **Containment:**
   ```bash
   # Block suspicious IP
   ufw deny from 123.456.789.0
   
   # Disable compromised user
   psql -U ethicsshield_user -d ethicsshield -c "
     UPDATE users SET active = FALSE WHERE id = 'suspicious-user-id';
   "
   ```

4. **Investigation:**
   - Review all actions by suspicious user
   - Check what data was accessed
   - Determine scope of breach

5. **Recovery:**
   - Restore from backup if needed
   - Reset passwords
   - Patch vulnerability

6. **Post-Incident:**
   - Document incident
   - Update security procedures
   - Notify affected users (if required)
   - Report to authorities (if required)

---

## 9. Monitoring & Troubleshooting

### Monitoring Dashboard

**Key Metrics to Monitor:**

1. **Application Health:**
   - Uptime
   - Response time (P50, P95, P99)
   - Error rate
   - Request rate

2. **System Resources:**
   - CPU usage
   - Memory usage
   - Disk I/O
   - Network traffic

3. **Database:**
   - Connection count
   - Query duration
   - Lock waits
   - Replication lag

4. **Business Metrics:**
   - New complaints (daily)
   - SLA compliance rate
   - Active investigations
   - Overdue items

**Monitoring Tools:**

```bash
# Real-time monitoring
htop  # CPU and memory
iotop # Disk I/O
nethogs # Network per process

# PostgreSQL monitoring
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT * FROM pg_stat_activity WHERE datname = 'ethicsshield';
"

# Redis monitoring
redis-cli info stats
redis-cli --stat
```

### Common Issues & Solutions

#### Issue 1: Application Not Starting

**Symptoms:**
- `systemctl start ethicsshield` fails
- Service shows as "failed" status

**Diagnosis:**
```bash
# Check service status
systemctl status ethicsshield

# Check logs
journalctl -u ethicsshield -n 100

# Check if port is already in use
netstat -tuln | grep 3000
```

**Solutions:**
```bash
# If port is in use, kill the process
lsof -ti:3000 | xargs kill -9

# If database connection fails, check DATABASE_URL
grep DATABASE_URL /var/www/ethicsshield/.env.production

# Test database connection
psql -U ethicsshield_user -d ethicsshield -c "SELECT 1"

# Restart service
systemctl restart ethicsshield
```

#### Issue 2: Slow Performance

**Symptoms:**
- API requests taking > 5 seconds
- High CPU usage
- Complaints loading slowly

**Diagnosis:**
```bash
# Check slow queries
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT query, calls, mean_exec_time, max_exec_time
  FROM pg_stat_statements
  ORDER BY mean_exec_time DESC
  LIMIT 10;
"

# Check cache hit rate
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT 
    sum(heap_blks_read) as heap_read,
    sum(heap_blks_hit) as heap_hit,
    round(sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) * 100, 2) as cache_hit_ratio
  FROM pg_statio_user_tables;
"

# Check table sizes
psql -U ethicsshield_user -d ethicsshield -c "
  SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
    pg_total_relation_size(schemaname||'.'||tablename) AS bytes
  FROM pg_tables
  WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
  ORDER BY bytes DESC
  LIMIT 10;
"
```

**Solutions:**
```sql
-- Add missing indexes
CREATE INDEX CONCURRENTLY idx_complaints_filing_date ON complaints(filing_date);
CREATE INDEX CONCURRENTLY idx_complaints_status ON complaints(status);

-- Vacuum and analyze
VACUUM ANALYZE;

-- Update statistics
ANALYZE;
```

```bash
# Increase shared_buffers (in postgresql.conf)
# Recommended: 25% of RAM
shared_buffers = 4GB

# Increase work_mem for complex queries
work_mem = 64MB

# Restart PostgreSQL
systemctl restart postgresql
```

#### Issue 3: Database Connection Pool Exhausted

**Symptoms:**
- Error: "sorry, too many clients already"
- Application hangs on database queries

**Diagnosis:**
```sql
-- Check current connections
SELECT count(*) FROM pg_stat_activity;

-- Check max connections
SHOW max_connections;

-- See what's using connections
SELECT datname, usename, count(*)
FROM pg_stat_activity
GROUP BY datname, usename;
```

**Solutions:**
```conf
# In postgresql.conf
max_connections = 200  # Increase from 100

# Restart PostgreSQL
systemctl restart postgresql
```

```env
# In .env.production
DATABASE_POOL_SIZE=50  # Increase from 20
```

```bash
# Restart application
systemctl restart ethicsshield
```

#### Issue 4: File Upload Failures

**Symptoms:**
- Evidence upload fails
- Error: "File too large" or "Upload failed"

**Diagnosis:**
```bash
# Check Nginx client_max_body_size
grep client_max_body_size /etc/nginx/sites-available/ethicsshield

# Check disk space
df -h

# Check S3 bucket permissions
aws s3 ls s3://ethicsshield-evidence/
```

**Solutions:**
```nginx
# In /etc/nginx/sites-available/ethicsshield
client_max_body_size 20M;  # Increase from 10M

# Reload Nginx
systemctl reload nginx
```

```bash
# If disk space is low, clean up old logs
journalctl --vacuum-time=30d
```

```bash
# If S3 access fails, check credentials
aws s3 ls --profile ethicsshield
```

#### Issue 5: Memory Leaks

**Symptoms:**
- Memory usage constantly increasing
- Application eventually crashes with OOM error

**Diagnosis:**
```bash
# Monitor memory usage over time
while true; do
  ps aux | grep node | grep -v grep | awk '{print $6}'
  sleep 60
done

# Check for memory leaks in Node.js
node --inspect dist/server.js
# Then use Chrome DevTools to take heap snapshots
```

**Solutions:**
```bash
# Restart application daily (temporary fix)
0 4 * * * systemctl restart ethicsshield

# Permanent fix: Identify and fix memory leak in code
# Use --max-old-space-size flag
node --max-old-space-size=4096 dist/server.js
```

### Health Check Endpoints

**Endpoints:**

```typescript
// GET /health - Overall health
{
  "status": "healthy|unhealthy",
  "timestamp": "2025-01-15T10:00:00.000Z",
  "uptime": 86400,
  "checks": [
    { "service": "database", "status": "ok", "latency": 5 },
    { "service": "redis", "status": "ok", "latency": 2 },
    { "service": "storage", "status": "ok", "latency": 50 }
  ]
}

// GET /health/database
{
  "status": "ok",
  "connections": {
    "active": 12,
    "idle": 8,
    "total": 20
  },
  "latency": 5
}

// GET /health/redis
{
  "status": "ok",
  "memory": {
    "used": "124MB",
    "peak": "256MB"
  },
  "latency": 2
}
```

---

## 10. API Reference

### Authentication

**Endpoint:** `POST /api/trpc/auth.employeeLogin`

**Request:**
```json
{
  "email": "employee@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "employee@example.com",
    "role": "employee"
  }
}
```

### Complaint Management

**Create Complaint:**

```bash
curl -X POST https://ethicsshield.example.com/api/trpc/posh.createComplaint \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "organization_id": "uuid",
    "is_anonymous": false,
    "filing_mode": "online",
    "incident_date": "2025-01-15",
    "incident_location": "Office Conference Room",
    "harassment_type": "sexually_coloured_remarks",
    "description": "Detailed description of incident (minimum 100 words)...",
    "respondent_name": "John Smith",
    "severity": "major"
  }'
```

**List Complaints:**

```bash
curl -X GET "https://ethicsshield.example.com/api/trpc/posh.listComplaints?input=%7B%22organization_id%22%3A%22uuid%22%2C%22status%22%3A%22under_inquiry%22%7D" \
  -H "Authorization: Bearer $TOKEN"
```

**Get Complaint Details:**

```bash
curl -X GET "https://ethicsshield.example.com/api/trpc/posh.getComplaint?input=%7B%22complaint_id%22%3A%22POSH/HYD/2025/0001%22%7D" \
  -H "Authorization: Bearer $TOKEN"
```

### SLA Dashboard

```bash
curl -X GET "https://ethicsshield.example.com/api/trpc/posh.getSLADashboard?input=%7B%22organization_id%22%3A%22uuid%22%7D" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:**
```json
{
  "summary": {
    "total_active": 15,
    "overdue_acknowledgments": 2,
    "overdue_inquiries": 1,
    "pending_actions": 3,
    "on_track": 9
  },
  "complaints": [
    {
      "complaint_id": "POSH/HYD/2025/0001",
      "status": "under_inquiry",
      "days_since_filing": 45,
      "sla_status": "on_track",
      "sla_indicator": {
        "color": "green",
        "label": "On Track"
      }
    }
  ]
}
```

### Investigation Reports

**Generate Report:**

```bash
curl -X GET "https://ethicsshield.example.com/api/trpc/posh.generateInvestigationReport?input=%7B%22complaint_id%22%3A%22POSH/HYD/2025/0001%22%7D" \
  -H "Authorization: Bearer $TOKEN"
```

### Rate Limits

| Endpoint | Limit |
|----------|-------|
| `/api/auth/send-otp` | 10 requests/hour per IP |
| `/api/auth/verify-otp` | 5 requests/5min per phone |
| `/api/posh/createComplaint` | 10 requests/hour per user |
| `/api/*` (all others) | 1000 requests/hour per user |

---

## 11. Database Management

### Database Schema

**Tables:**
- organizations (1,000s of records)
- icc_committees (100s of records)
- icc_members (1,000s of records)
- complaints (10,000s of records) - Main table
- complaint_timeline (100,000s of records)
- inquiries (10,000s of records)
- evidence_files (100,000s of records)
- audit_logs (Millions of records)

### Database Optimization

**Index Maintenance:**

```sql
-- List missing indexes
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname = 'public'
  AND n_distinct > 100
  AND correlation < 0.5
ORDER BY n_distinct DESC;

-- Rebuild indexes
REINDEX DATABASE ethicsshield;
```

**Vacuum Strategy:**

```sql
-- Manual vacuum
VACUUM VERBOSE ANALYZE complaints;

-- Autovacuum settings (in postgresql.conf)
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
```

**Partitioning (for large tables):**

```sql
-- Partition complaints by year
CREATE TABLE complaints_2025 PARTITION OF complaints
FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE complaints_2026 PARTITION OF complaints
FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');
```

### Database Queries

**Common Queries:**

```sql
-- Active complaints with SLA status
SELECT * FROM v_active_complaints_sla;

-- ICC composition compliance
SELECT * FROM v_icc_compliance WHERE is_compliant = FALSE;

-- Monthly complaint statistics
SELECT 
  DATE_TRUNC('month', filing_date) as month,
  COUNT(*) as total_complaints,
  COUNT(*) FILTER (WHERE status = 'closed') as closed,
  COUNT(*) FILTER (WHERE status IN ('submitted', 'acknowledged', 'under_inquiry')) as active
FROM complaints
WHERE filing_date >= NOW() - INTERVAL '12 months'
GROUP BY month
ORDER BY month DESC;

-- Department-wise breakdown
SELECT 
  respondent_department,
  COUNT(*) as total_complaints,
  COUNT(*) FILTER (WHERE severity = 'severe') as severe_cases,
  AVG(EXTRACT(DAY FROM inquiry_end_date - filing_date)) as avg_resolution_days
FROM complaints
WHERE filing_date >= NOW() - INTERVAL '1 year'
GROUP BY respondent_department
ORDER BY total_complaints DESC;
```

---

## 12. Integrations

### Email Integration (SendGrid)

**Setup:**

1. Create SendGrid account
2. Verify sender identity
3. Create API key
4. Configure templates

**Configuration:**

```env
SENDGRID_API_KEY=SG.xxxxx
EMAIL_FROM=noreply@ethicsshield.com
EMAIL_FROM_NAME=EthicsShield
```

**Testing:**

```bash
curl -X POST https://api.sendgrid.com/v3/mail/send \
  -H "Authorization: Bearer $SENDGRID_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "personalizations": [{
      "to": [{"email": "test@example.com"}]
    }],
    "from": {"email": "noreply@ethicsshield.com"},
    "subject": "Test Email",
    "content": [{
      "type": "text/plain",
      "value": "This is a test email."
    }]
  }'
```

### SMS Integration (Twilio)

**Setup:**

1. Create Twilio account
2. Purchase phone number
3. Get Account SID and Auth Token

**Configuration:**

```env
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
```

**Testing:**

```bash
curl -X POST "https://api.twilio.com/2010-04-01/Accounts/$TWILIO_ACCOUNT_SID/Messages.json" \
  --data-urlencode "From=$TWILIO_PHONE_NUMBER" \
  --data-urlencode "To=+919876543210" \
  --data-urlencode "Body=Test SMS from EthicsShield" \
  -u "$TWILIO_ACCOUNT_SID:$TWILIO_AUTH_TOKEN"
```

### File Storage (AWS S3)

**Setup:**

1. Create S3 bucket
2. Enable versioning
3. Configure lifecycle rules
4. Create IAM user with S3 access

**Configuration:**

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_S3_BUCKET=ethicsshield-evidence
AWS_S3_ENCRYPTION=AES256
```

**Bucket Policy:**

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::123456789012:user/ethicsshield-app"
      },
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::ethicsshield-evidence/*"
    }
  ]
}
```

**Testing:**

```bash
# Upload test file
aws s3 cp test.txt s3://ethicsshield-evidence/test/

# List files
aws s3 ls s3://ethicsshield-evidence/

# Download file
aws s3 cp s3://ethicsshield-evidence/test/test.txt ./
```

---

## 13. Compliance & Reporting

### Annual Report Generation

#### POSH Annual Report (Section 21)

**Automated System:**

The system provides comprehensive annual report generation as required by Section 21 of the POSH Act.

**API Endpoints:**
```
/api/trpc/posh.generateAnnualReport - Generate report data
/api/trpc/posh.exportAnnualReportPdf - Export as PDF
```

**Report Components:**

1. **Organization Information:**
   - Organization name and registration number
   - Total employees and aggrieved women count
   - Head office address, district, and state
   - District Officer details

2. **Complaints Summary:**
   - Total complaints received during financial year
   - Complaints disposed (closed, dismissed, withdrawn)
   - Complaints pending
   - Cases beyond 90 days (with reasons for delay)

3. **Nature of Actions Taken:**
   - Written apology
   - Warning/reprimand
   - Withhold promotion/increment
   - Termination of service
   - Counseling
   - Other disciplinary actions

4. **Training & Awareness:**
   - Number of workshops conducted
   - Total employees trained
   - Department-wise training breakdown
   - ICC-specific training completion rates

5. **Committee Composition:**
   - Current ICC members with roles
   - Presiding officer details
   - External member details
   - Committee term validity

**Manual Generation:**

```sql
-- Generate annual report data
SELECT 
  o.name as organization_name,
  o.registration_number,
  '2024-2025' as financial_year,
  COUNT(*) as total_complaints,
  COUNT(*) FILTER (WHERE status IN ('closed', 'dismissed', 'withdrawn')) as complaints_disposed,
  COUNT(*) FILTER (WHERE status NOT IN ('closed', 'dismissed', 'withdrawn')) as complaints_pending,
  COUNT(*) FILTER (WHERE EXTRACT(DAY FROM inquiry_end_date - filing_date) > 90) as cases_beyond_90_days,
  COUNT(DISTINCT at.id) FILTER (WHERE at.action_type IN ('terminate_service', 'withhold_promotion')) as serious_actions,
  COUNT(DISTINCT ap.id) as workshops_conducted,
  SUM(ap.participants_count) as employees_trained
FROM organizations o
LEFT JOIN complaints c ON c.organization_id = o.id 
  AND c.filing_date >= '2024-04-01' 
  AND c.filing_date < '2025-04-01'
LEFT JOIN actions_taken at ON at.complaint_id = c.id
LEFT JOIN awareness_programs ap ON ap.organization_id = o.id
  AND ap.program_date >= '2024-04-01'
  AND ap.program_date < '2025-04-01'
WHERE o.id = 'your-org-uuid'
GROUP BY o.id, o.name, o.registration_number;
```

**Automated via API:**

```bash
curl -X POST https://ethicsshield.example.com/api/trpc/posh.generateAnnualReport \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "organization_id": "uuid",
    "financial_year": "2024-2025"
  }'
```

**User Interface:**

1. Admin navigates to `/admin/annual-report`
2. System auto-populates current financial year
3. Selects desired financial year from dropdown
4. Reviews pre-populated data in form
5. Adds any manual notes/observations
6. Clicks **Generate Report**
7. System compiles all statutory data
8. Generates PDF in District Officer format
9. Downloads PDF for submission
10. Uploads submission acknowledgment (optional)

#### Investigation Report Management

**Report Template Sections:**

**A. Case Information**
- Complaint ID, filing details, investigation period
- Committee members assigned

**B. Initial Assessment**
- Classification, severity, impact analysis

**C. Investigation Plan**
- Key issues, evidence strategy, witness list

**D. Investigation Process**
- Evidence collection (physical, digital, documents)
- Statement recording (aggrieved, respondent, witnesses)
- Chain of custody maintenance

**E. Findings**
- Undisputed facts, disputed facts
- Evidence analysis, credibility assessment
- Conclusion (Substantiated/Not Substantiated/Partially)

**F. Recommendations**
- Remedial measures for complainant
- Actions against respondent
- Future compliance improvements
- Monitoring plan

**G. Committee Member Notes**
- Individual observations
- Dissenting opinions (if any)

**H. Case Closure**
- Closure date, communication dates
- Final implementation notes

**API Endpoints:**
```
/api/trpc/posh.updateInvestigationReport - Update report sections
/api/trpc/posh.generateInvestigationReport - Generate PDF
```

### SLA Compliance Tracking

**Real-Time SLA Dashboard:**

```sql
SELECT 
  'Acknowledgment SLA' as metric,
  COUNT(*) FILTER (WHERE acknowledgment_date <= filing_date + INTERVAL '7 days') as compliant,
  COUNT(*) FILTER (WHERE acknowledgment_date > filing_date + INTERVAL '7 days' OR acknowledgment_date IS NULL) as non_compliant,
  ROUND(100.0 * COUNT(*) FILTER (WHERE acknowledgment_date <= filing_date + INTERVAL '7 days') / COUNT(*), 2) as compliance_rate
FROM complaints
WHERE filing_date >= NOW() - INTERVAL '90 days'

UNION ALL

SELECT 
  'Inquiry SLA' as metric,
  COUNT(*) FILTER (WHERE inquiry_end_date <= filing_date + INTERVAL '90 days') as compliant,
  COUNT(*) FILTER (WHERE inquiry_end_date > filing_date + INTERVAL '90 days' OR (inquiry_start_date IS NOT NULL AND inquiry_end_date IS NULL AND filing_date < NOW() - INTERVAL '90 days')) as non_compliant,
  ROUND(100.0 * COUNT(*) FILTER (WHERE inquiry_end_date <= filing_date + INTERVAL '90 days') / NULLIF(COUNT(*), 0), 2) as compliance_rate
FROM complaints
WHERE filing_date >= NOW() - INTERVAL '6 months'

UNION ALL

SELECT 
  'Action Implementation SLA' as metric,
  COUNT(*) FILTER (WHERE action_implementation_date <= action_recommended_date + INTERVAL '60 days') as compliant,
  COUNT(*) FILTER (WHERE action_implementation_date > action_recommended_date + INTERVAL '60 days' OR (action_recommended_date IS NOT NULL AND action_implementation_date IS NULL AND action_recommended_date < NOW() - INTERVAL '60 days')) as non_compliant,
  ROUND(100.0 * COUNT(*) FILTER (WHERE action_implementation_date <= action_recommended_date + INTERVAL '60 days') / NULLIF(COUNT(*), 0), 2) as compliance_rate
FROM actions_taken at
JOIN complaints c ON c.id = at.complaint_id
WHERE c.filing_date >= NOW() - INTERVAL '6 months';
```

### Audit Trail

**Export Audit Logs:**

```bash
# Export last 30 days
psql -U ethicsshield_user -d ethicsshield -c "\copy (
  SELECT * FROM audit_logs 
  WHERE timestamp >= NOW() - INTERVAL '30 days' 
  ORDER BY timestamp DESC
) TO '/tmp/audit_logs.csv' CSV HEADER"
```

**Common Audit Queries:**

```sql
-- User activity summary
SELECT 
  u.name,
  u.email,
  COUNT(*) as total_actions,
  COUNT(DISTINCT action_type) as unique_actions,
  MIN(timestamp) as first_action,
  MAX(timestamp) as last_action
FROM audit_logs al
JOIN users u ON u.id = al.user_id
WHERE al.timestamp >= NOW() - INTERVAL '30 days'
GROUP BY u.id, u.name, u.email
ORDER BY total_actions DESC;

-- Sensitive data access
SELECT 
  u.name,
  al.action_type,
  al.table_name,
  al.record_id,
  al.timestamp
FROM audit_logs al
JOIN users u ON u.id = al.user_id
WHERE al.is_sensitive_data = TRUE
  AND al.timestamp >= NOW() - INTERVAL '7 days'
ORDER BY al.timestamp DESC;
```

---

## 14. Performance Tuning

### PostgreSQL Tuning

```conf
# /etc/postgresql/15/main/postgresql.conf

# Memory Settings
shared_buffers = 4GB              # 25% of RAM
effective_cache_size = 12GB       # 75% of RAM
maintenance_work_mem = 1GB        # For VACUUM, CREATE INDEX
work_mem = 64MB                   # Per query operation

# Checkpoint Settings
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100

# Query Planner
random_page_cost = 1.1           # For SSD
effective_io_concurrency = 200   # For SSD

# Connections
max_connections = 200
```

### Application Tuning

**Connection Pooling:**

```typescript
// db/client.ts
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,                    // Max connections
  idleTimeoutMillis: 30000,   // 30 seconds
  connectionTimeoutMillis: 2000, // 2 seconds
});
```

**Caching Strategy:**

```typescript
// Cache frequently accessed data
const cacheMiddleware = async (c, next) => {
  const cacheKey = c.req.url;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return c.json(JSON.parse(cached));
  }
  
  await next();
  
  // Cache response for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(c.res));
};
```

### Frontend Optimization

**React Query Configuration:**

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      cacheTime: 30 * 60 * 1000,   // 30 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});
```

**Code Splitting:**

```typescript
// Lazy load routes
const AdminDashboard = lazy(() => import('./admin/dashboard'));
const Cases = lazy(() => import('./admin/cases'));
```

---

## 15. Disaster Recovery

### Disaster Recovery Plan

**RTO (Recovery Time Objective):** 4 hours  
**RPO (Recovery Point Objective):** 15 minutes

### Failover Procedures

**Database Failover:**

```bash
# Promote replica to primary
pg_ctl promote -D /var/lib/postgresql/data

# Update application DATABASE_URL
sed -i 's/primary-db/replica-db/' .env.production

# Restart application
systemctl restart ethicsshield
```

**Application Failover:**

```bash
# Update DNS to point to standby server
# Or update load balancer to remove failed server

# On standby server:
systemctl start ethicsshield
```

### Disaster Recovery Testing

**Quarterly DR Test:**

```bash
#!/bin/bash
# dr-test.sh

echo "=== Disaster Recovery Test $(date) ==="

# 1. Simulate primary database failure
echo "1. Stopping primary database..."
ssh primary-db "systemctl stop postgresql"

# 2. Promote replica
echo "2. Promoting replica..."
ssh replica-db "pg_ctl promote -D /var/lib/postgresql/data"

# 3. Update application
echo "3. Updating application configuration..."
ssh app-server "sed -i 's/primary-db/replica-db/' .env.production && systemctl restart ethicsshield"

# 4. Verify application
echo "4. Verifying application..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://ethicsshield.example.com/health)
if [ "$STATUS" == "200" ]; then
    echo "✅ Application is healthy"
else
    echo "❌ Application health check failed"
    exit 1
fi

# 5. Restore primary
echo "5. Restoring primary database..."
ssh primary-db "systemctl start postgresql"

# 6. Demote replica back to replica
ssh replica-db "pg_ctl restart -D /var/lib/postgresql/data"

# 7. Restore application to use primary
ssh app-server "sed -i 's/replica-db/primary-db/' .env.production && systemctl restart ethicsshield"

echo "=== DR Test Complete ==="
```

---

## Appendix A: Command Reference

### System Commands

```bash
# Service management
systemctl start ethicsshield
systemctl stop ethicsshield
systemctl restart ethicsshield
systemctl status ethicsshield
systemctl enable ethicsshield
systemctl disable ethicsshield

# View logs
journalctl -u ethicsshield -f
journalctl -u ethicsshield --since "1 hour ago"
journalctl -u ethicsshield -n 100

# Check listening ports
netstat -tuln | grep LISTEN
lsof -i :3000

# Process management
ps aux | grep node
kill -9 <PID>
```

### Database Commands

```bash
# Connect to database
psql -U ethicsshield_user -d ethicsshield

# Backup
pg_dump -U ethicsshield_user ethicsshield > backup.sql
pg_dump -U ethicsshield_user ethicsshield | gzip > backup.sql.gz

# Restore
psql -U ethicsshield_user ethicsshield < backup.sql
gunzip -c backup.sql.gz | psql -U ethicsshield_user ethicsshield

# Check database size
psql -U ethicsshield_user -d ethicsshield -c "SELECT pg_size_pretty(pg_database_size('ethicsshield'))"

# Vacuum
psql -U ethicsshield_user -d ethicsshield -c "VACUUM ANALYZE"
```

### Redis Commands

```bash
# Connect
redis-cli

# Check status
redis-cli ping

# Get info
redis-cli info

# Monitor commands
redis-cli monitor

# Clear cache
redis-cli FLUSHDB
```

---

## Appendix B: Troubleshooting Checklist

### Pre-Flight Checklist

- [ ] All services running (ethicsshield, postgresql, redis)
- [ ] Database connection working
- [ ] Health endpoint returning 200
- [ ] SSL certificate valid
- [ ] Disk space > 20% free
- [ ] No critical errors in logs
- [ ] Backups completing successfully
- [ ] SLA compliance > 95%

### Issue Resolution Flowchart

```
Issue Reported
      ↓
Is service running? → NO → Start service → Monitor
      ↓ YES
Is database reachable? → NO → Check network/firewall → Fix
      ↓ YES
Are there errors in logs? → YES → Identify error → Fix
      ↓ NO
Is performance slow? → YES → Check query performance → Optimize
      ↓ NO
Escalate to development team
```

---

## Appendix C: Glossary

**POSH Terms:**
- **ICC** - Internal Complaints Committee  
- **LCC** - Local Complaints Committee  
- **POSH** - Prevention of Sexual Harassment  
- **SLA** - Service Level Agreement (Statutory deadlines)

**Safety Terms:**
- **TRIR** - Total Recordable Incident Rate
- **LTIR** - Lost Time Incident Rate
- **DART** - Days Away, Restricted, or Transferred Rate
- **OSHA** - Occupational Safety and Health Administration
- **LOTO** - Lockout/Tagout
- **PPE** - Personal Protective Equipment
- **HazCom** - Hazard Communication
- **PSM** - Process Safety Management
- **SME** - Subject Matter Expert
- **RCA** - Root Cause Analysis

**Technical Terms:**
- **RTO** - Recovery Time Objective  
- **RPO** - Recovery Point Objective  
- **WAL** - Write-Ahead Logging  
- **OTP** - One-Time Password  
- **2FA** - Two-Factor Authentication  

---

## Document End

**EthicsShield - Product Manual v1.0**

For technical support: support@ethicsshield.com  
For latest updates: https://docs.ethicsshield.com/manual

**EthicsShield - Where Ethics Meet Technology**
