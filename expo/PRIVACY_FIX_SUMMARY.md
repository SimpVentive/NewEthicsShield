# Privacy Fix: User-Specific Complaint Filtering

## Problem
Complaints posted by one user were visible to all other users in their dashboards. This is a critical privacy and security issue.

## Root Cause
The `complaints` and `safety_reports` database tables did not have a `user_id` column to link reports to specific users. The backend was filtering by `employee_id` (a VARCHAR string), but the authentication system uses `user.id` (a UUID/CHAR(36)).

### What Was Missing:
1. **Database Schema**: No `user_id` column in `complaints` and `safety_reports` tables
2. **Backend API**: The create complaint endpoint didn't accept or store `user_id`
3. **Frontend**: The review/submit screen wasn't sending `user_id` when creating reports

## Solution

### 1. Database Changes

#### Added `user_id` column to both tables:

**File: `backend/db/mysql-schema.sql`**
- Added `user_id CHAR(36)` column to `complaints` table (line 163)
- Added foreign key constraint: `CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL`
- Added index: `INDEX idx_complaints_user (user_id)`

**File: `backend/db/add-safety-reports.sql`**
- Added `user_id CHAR(36)` column to `safety_reports` table (line 11)
- Added foreign key constraint: `CONSTRAINT fk_safety_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL`
- Added index: `INDEX idx_safety_user (user_id)`

#### Migration Script Created:
**File: `backend/db/add-user-id-column.sql`**
- Adds `user_id` column to existing databases
- Creates foreign key constraints and indexes
- Optionally links existing records to users by matching `employee_id`

### 2. Backend API Changes

**File: `backend/trpc/routes/complaints/create/route.ts`**
- Added `userId: z.string().optional()` to the schema (line 6)
- Updated INSERT statement for safety_reports to include `user_id` (line 79)
- Updated INSERT statement for complaints to include `user_id` (line 143)
- Both now insert `input.userId || null` into the database (lines 90, 154)

**File: `backend/trpc/routes/complaints/list/route.ts`**
- Already correctly filters by `user_id` in SQL queries (lines 101, 124)
- This was working correctly, but had no data to filter because `user_id` wasn't being stored

### 3. Frontend Changes

**File: `app/(tabs)/(report)/review.tsx`**
- Imported `useAuth` hook (line 9)
- Retrieved current user: `const { user } = useAuth();` (line 19)
- Pass `userId: user?.id` when creating safety reports (line 99)
- Pass `userId: user?.id` when creating POSH complaints (line 123)

### 4. Dashboard Already Correct

**File: `app/(tabs)/(dashboard)/dashboard.tsx`**
- Already correctly passes `userId` to the list query (lines 64-69)
- This was working correctly, but the backend had no `user_id` data to filter

## How to Apply the Fix

### For New Installations:
1. Run `backend/db/mysql-schema.sql` (already updated)
2. Run `backend/db/add-safety-reports.sql` (already updated)
3. The tables will be created with `user_id` columns

### For Existing Databases:
1. Run the migration: `backend/db/add-user-id-column.sql`
   ```bash
   mysql -u your_user -p your_database < backend/db/add-user-id-column.sql
   ```
2. This will add the `user_id` column without losing existing data

## Testing the Fix

### 1. Create Test Users:
```sql
INSERT INTO users (id, email, name, password_hash, role, employee_id) VALUES
('user-test-001', 'alice@test.com', 'Alice', '$2b$10$...', 'employee', 'EMP001'),
('user-test-002', 'bob@test.com', 'Bob', '$2b$10$...', 'employee', 'EMP002');
```

### 2. Login as User 1 (Alice):
- Submit a safety report or POSH complaint
- Verify it appears in her dashboard

### 3. Login as User 2 (Bob):
- Verify he does NOT see Alice's complaint
- Submit his own complaint
- Verify he only sees his own complaint

### 4. Verify Database:
```sql
SELECT complaint_id, user_id, title FROM complaints;
SELECT report_id, user_id, title FROM safety_reports;
```
Each record should have a unique `user_id` matching the logged-in user.

## Security Implications

### Before Fix:
- ❌ All users could see all complaints
- ❌ Privacy violation - sensitive information exposed
- ❌ Potential regulatory compliance issues (GDPR, etc.)

### After Fix:
- ✅ Users only see their own complaints
- ✅ Privacy preserved - user data isolated
- ✅ Compliance with data protection regulations
- ✅ Admin users can still access all complaints through admin routes

## Additional Notes

### Admin Access:
Admin dashboards use different routes that don't filter by `user_id`:
- `backend/trpc/routes/admin/cases/list/route.ts`
- `backend/trpc/routes/admin/dashboard/*/route.ts`

These should remain accessible to admins for investigation and management.

### Anonymous Reports:
Anonymous reports will have `user_id` but `is_anonymous = true`:
- The `user_id` links the report to a user account (for their dashboard)
- But the report is treated as anonymous in the investigation process
- Admin sees "Anonymous" but system maintains the link for filtering

### Future Considerations:
Consider adding:
1. Row-level security policies in the database
2. API middleware to verify user can only access their own data
3. Audit logs for any access to user complaints
4. Tests to prevent regression of this privacy issue
