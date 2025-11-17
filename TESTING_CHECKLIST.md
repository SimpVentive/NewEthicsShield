# Testing Checklist - CRUD Operations

## ✅ What Has Been Fixed

### Admin User Management
- ✅ User creation now saves to database
- ✅ User listing now fetches from database  
- ✅ Frontend fully integrated with backend via tRPC
- ✅ Search functionality working
- ✅ Loading states and error handling added

### Complaint Management
- ✅ Already working - saves to database
- ✅ File uploads working with S3

## 🧪 How to Test

### Test 1: Create a New User
1. Login as admin
2. Navigate to: **Admin Dashboard → User Management** or directly to `/admin/users`
3. Click **"Add User"** button
4. Fill in the form:
   - **Full Name**: John Doe *(required)*
   - **Email**: john.doe@example.com *(required)*
   - **Employee ID**: EMP001 *(optional)*
   - **Phone**: +91 98765 43210 *(optional)*
   - **Department**: HR *(optional)*
   - **Designation**: Manager *(optional)*
   - **Role**: Select "Employee" *(required)*
5. Click **"Create User"**
6. You should see a success alert with the temporary password
7. The new user should appear in the list immediately

**Expected Result**: User is created in database and visible in the list

### Test 2: Search for Users
1. In the User Management page, use the search box at the top
2. Type part of a user's name, email, or employee ID
3. Results should filter in real-time

**Expected Result**: Only matching users are displayed

### Test 3: Create Another User with Different Role
1. Click **"Add User"** again
2. Fill in details:
   - **Full Name**: Jane Smith
   - **Email**: jane.smith@example.com
   - **Role**: Select "ICC Member"
3. Click **"Create User"**

**Expected Result**: User created with ICC Member role

### Test 4: Try to Create Duplicate Email
1. Click **"Add User"**
2. Use an email that already exists (e.g., john.doe@example.com)
3. Click **"Create User"**

**Expected Result**: Error message "User with this email already exists"

### Test 5: View User Details
1. Look at the user cards in the list
2. Verify each user shows:
   - Name and Employee ID
   - Role
   - Email and phone (if provided)
   - Department and designation (if provided)
   - Status badge (Active/Inactive)
   - Creation date

**Expected Result**: All user information displays correctly

### Test 6: Check Complaint Creation (Should Still Work)
1. Go to **Report → Start Report**
2. Fill in all fields across the steps
3. Upload a file in the Evidence step
4. Review and submit

**Expected Result**: 
- Report is saved to database
- You get a success screen with complaint ID
- File is uploaded to S3

### Test 7: Check Dashboard Listings
1. Go to **Dashboard** tab
2. Your newly created complaint should appear in recent complaints
3. Go to **Admin Dashboard**
4. The complaint should appear in admin's complaint list

**Expected Result**: Complaints visible in both user and admin views

## 🔍 What to Check in Database

If you have access to the MySQL database, verify:

### After Creating Users:
```sql
SELECT id, employee_id, email, name, role, department, 
       designation, is_active, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 10;
```

**Expected**: New users appear with all fields populated correctly

### After Creating Complaints:
```sql
SELECT complaint_id, tracking_id, reporter_name, title, 
       status, created_at 
FROM complaints 
ORDER BY created_at DESC 
LIMIT 5;
```

**Expected**: New complaints appear in database

## 🚨 Common Issues & Solutions

### Issue: "tRPC client error" or "Failed to fetch"
**Solution**: 
- Check that backend is running
- Verify database connection in backend logs
- Check browser console for detailed errors

### Issue: Users not appearing in list
**Solution**:
- Click the Retry button if error is shown
- Check backend logs for database connection errors
- Verify MySQL credentials in .env file

### Issue: "Failed to create user"  
**Solution**:
- Check if email already exists in database
- Verify required fields are filled
- Check backend logs for specific error message

### Issue: File upload fails
**Solution**:
- Check S3 configuration
- Verify presigned URL generation
- Check browser console for CORS errors

## 📊 What Works vs What's Still Mock Data

### ✅ Now Working (Real Database):
- Admin user creation
- Admin user listing
- Admin user search
- Complaint creation (was already working)
- Complaint listing (was already working)
- File uploads (was already working)

### ⚠️  Still Uses Mock Data (To Be Fixed Later):
- Investigators list in admin panel
- Committees list in admin panel  
- Committee members list in admin panel
- Auditors list in admin panel
- Dashboard statistics/charts

These can be connected using the same pattern as user management.

## 📝 Notes for Testing

1. **Test in order**: Follow Test 1 → Test 7 sequence
2. **Check console**: Keep browser console open to see logs
3. **Backend logs**: Monitor backend console for database queries
4. **Clear cache**: If strange behavior, try clearing browser cache
5. **Network tab**: Use browser DevTools Network tab to see API calls

## ✅ Success Criteria

All tests pass if:
- ✅ New users can be created via admin panel
- ✅ Created users appear in database
- ✅ Users can be searched by name/email/ID
- ✅ Duplicate emails are rejected
- ✅ User details display correctly
- ✅ Complaints can still be created (existing functionality preserved)
- ✅ No console errors during normal operations

## 🎯 Performance Expectations

- User list should load in < 2 seconds
- User creation should complete in < 1 second  
- Search should be instant (client-side filtering after initial load)
- Page transitions should be smooth

---

**Report any issues with**:
1. Screenshots of error messages
2. Browser console logs
3. Steps to reproduce
4. Expected vs actual behavior
