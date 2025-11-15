# Admin Login Backend Integration - Fix Summary

## Problem
Admin login authentication was NOT connected to the backend - it was using mock `setTimeout()` code that bypassed actual database authentication.

## Solution Implemented

### 1. Created Backend Admin Login Endpoint
**File:** `backend/trpc/routes/auth/admin-login/route.ts`

**Features:**
- ✅ Validates admin credentials against MySQL database
- ✅ Checks user has admin role (admin, ceo, chro, legal, ICC_member, case_manager)
- ✅ Verifies password using bcrypt
- ✅ Handles account lockout after failed attempts
- ✅ Supports 2FA authentication
- ✅ Returns proper error messages
- ✅ Logs all authentication attempts

**Key Security Features:**
- Email + password authentication
- Role-based access control (RBAC)
- Account lockout after 5 failed attempts (30 minute lockout)
- Password hash verification with bcrypt
- 2FA code generation and storage
- Audit trail logging

### 2. Updated tRPC Router
**File:** `backend/trpc/app-router.ts`

**Changes:**
- Added `adminLogin` procedure to auth router
- Now available at: `trpc.auth.adminLogin`

### 3. Connected Frontend to Backend
**File:** `app/admin-login.tsx`

**Changes:**
- Removed mock `setTimeout()` authentication
- Added `trpc.auth.adminLogin.useMutation()` hook
- Integrated with `useAuth()` store for 2FA verification
- Added proper loading states using `mutation.isPending`
- Added error handling with user-friendly messages
- Stores authenticated user in AsyncStorage
- Redirects to admin dashboard after successful login

**Authentication Flow:**
1. User enters email + password
2. Frontend validates form data
3. Calls `adminLoginMutation.mutate({ email, password })`
4. Backend verifies credentials and role
5. If 2FA enabled: Shows 2FA screen
6. User enters 2FA code (test code: `123456`)
7. Calls `verify2FAMutation.mutate({ userId, code })`
8. On success: Saves user to AsyncStorage and redirects to admin dashboard

### 4. Created Admin Test Users SQL
**File:** `backend/db/add-admin-users.sql`
**Helper:** `backend/db/generate-admin-hash.ts`

**Test Accounts:**
```
Email: admin@aparna.com
Password: Admin@123
Role: admin
2FA: Enabled (code: 123456)

Email: ceo@aparna.com
Password: Admin@123
Role: ceo
2FA: Enabled (code: 123456)

Email: chro@aparna.com
Password: Admin@123
Role: chro
2FA: Enabled (code: 123456)

Email: legal@aparna.com
Password: Admin@123
Role: legal
2FA: Enabled (code: 123456)

Email: cases@aparna.com
Password: Admin@123
Role: case_manager
2FA: Enabled (code: 123456)

Email: icc@aparna.com
Password: Admin@123
Role: icc_member
2FA: Enabled (code: 123456)
```

## How to Deploy

### Step 1: Generate Password Hashes
```bash
cd backend/db
bun run generate-admin-hash.ts
```
This will output the SQL with proper bcrypt hashes.

### Step 2: Run SQL Script
Copy the output SQL and run it in your MySQL database:
```bash
mysql -u your_user -p your_database < add-admin-users.sql
```

Or use your MySQL client to execute the INSERT statements.

### Step 3: Test Login
1. Open admin login: `/admin-login`
2. Enter credentials: `admin@aparna.com` / `Admin@123`
3. Click "Sign In"
4. Backend will authenticate and send 2FA code
5. Enter 2FA code: `123456`
6. Click "Verify & Login"
7. Should redirect to admin dashboard

## What's Different Now

### Before:
```typescript
// Mock code - NO backend call
const handleLogin = async () => {
  setIsLoading(true);
  setTimeout(() => {
    setIsLoading(false);
    setShow2FA(true);  // Always succeeded
  }, 1500);
};
```

### After:
```typescript
// Real backend authentication
const adminLoginMutation = trpc.auth.adminLogin.useMutation({
  onSuccess: async (data) => {
    if (data.require2FA) {
      setShow2FA(true);
      setUserId(data.userId);
    } else {
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      router.replace('/(admin)/admin-dashboard');
    }
  },
  onError: (error) => {
    setError(error.message);
  },
});

const handleLogin = async () => {
  if (!validateForm()) return;
  adminLoginMutation.mutate({ email, password });
};
```

## Security Considerations

1. **Password Storage:** Passwords are hashed with bcrypt (cost factor 10)
2. **Role Verification:** Backend checks user has admin-level role
3. **Failed Login Protection:** Account locks after 5 failed attempts
4. **2FA Protection:** Requires 6-digit code verification
5. **Audit Trail:** All login attempts are logged
6. **Session Management:** User data stored in AsyncStorage after authentication
7. **Error Messages:** Generic messages to prevent user enumeration

## Testing Checklist

- [ ] Test with valid admin credentials
- [ ] Test with invalid email
- [ ] Test with invalid password
- [ ] Test with non-admin user (should fail)
- [ ] Test 2FA flow
- [ ] Test account lockout (5 failed attempts)
- [ ] Verify user data is saved to AsyncStorage
- [ ] Verify redirect to admin dashboard
- [ ] Test error messages display correctly
- [ ] Check console logs for debugging

## Database Schema Requirements

The users table must have these fields:
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `role` (ENUM including admin roles)
- `is_active` (BOOLEAN)
- `failed_login_attempts` (INT)
- `account_locked_until` (TIMESTAMP)
- `two_factor_enabled` (BOOLEAN)

## API Endpoints

### Admin Login
**Endpoint:** `POST /api/trpc/auth.adminLogin`

**Input:**
```typescript
{
  email: string;
  password: string;
}
```

**Output:**
```typescript
{
  success: boolean;
  require2FA: boolean;
  userId: number;
  token?: string;
  user?: {
    id: number;
    user_type: string;
    name: string;
    email: string;
    mobile: string;
    role: string;
    department: string;
    designation: string;
  };
  message: string;
}
```

### Verify 2FA (Existing)
**Endpoint:** `POST /api/trpc/auth.verify2FA`

**Input:**
```typescript
{
  userId: number;
  code: string;
}
```

**Output:**
```typescript
{
  success: boolean;
  user: UserObject;
  message: string;
}
```

## Next Steps

1. Run the SQL script to add admin users to database
2. Test admin login with the test credentials
3. Verify 2FA flow works correctly
4. Check that admin dashboard is accessible after login
5. Monitor console logs for any errors
6. Update password policy if needed
7. Configure proper 2FA (SMS/Email) for production

## Notes

- The 2FA code is hardcoded to `123456` for testing purposes
- In production, implement proper 2FA with SMS or authenticator app
- All admin roles (admin, ceo, chro, legal, case_manager, icc_member) can access admin portal
- The backend validates role on every request
- Session management is handled via AsyncStorage (consider JWT tokens for production)
