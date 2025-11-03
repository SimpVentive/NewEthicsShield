# Database & Backend Fixes Applied

## Summary
Fixed critical issues preventing data from reaching the backend database. The application was using dummy data and not persisting safety reports to the database.

---

## Issues Identified

### 1. **Missing Database Schema for Safety Reports**
- **Problem**: Safety reports had no database tables - only POSH complaints existed
- **Impact**: All safety report submissions were lost, only mock data was returned

### 2. **Backend Not Persisting Data**
- **Problem**: The `complaints/create` route only returned success without saving to database
- **Impact**: No data was actually stored, making reports inaccessible later

### 3. **File Upload Not Working**
- **Problem**: Files were marked as uploaded but never sent to storage
- **Impact**: Evidence attachments were lost

### 4. **Report Generation Using Dummy Data**
- **Problem**: PDF generation used hardcoded template, not actual report data
- **Impact**: Generated reports didn't reflect submitted information

### 5. **List & Get Routes Using Mock Data**
- **Problem**: Fetching complaints returned hardcoded mock data
- **Impact**: Admin dashboard showed fake data, not real reports

---

## Fixes Applied

### 1. Database Schema (`backend/db/add-safety-reports.sql`)
Created comprehensive safety reports database structure:

```sql
CREATE TABLE safety_reports (
  - report_id (unique identifier like SAFE-xxxx)
  - tracking_id (for anonymous tracking)
  - title, description, location
  - incident_date, incident_time
  - categories (JSON array of safety categories)
  - severity (low/medium/high)
  - person_involved
  - people_involved (JSON array)
  - evidence_files (JSON array)
  - status tracking
  - investigation fields
  - timestamps
)

CREATE TABLE safety_report_timeline (
  - Event tracking for safety reports
)
```

**Key Features:**
- Supports multiple safety categories per report
- JSON storage for flexible data structures
- Full-text search on title, description, location
- Investigation workflow support
- Proper foreign key relationships

### 2. Backend Create Route (`backend/trpc/routes/complaints/create/route.ts`)

**Changes:**
- ✅ Added database persistence using MySQL client
- ✅ Separates safety reports from POSH complaints
- ✅ Properly serializes JSON fields (categories, people, evidence)
- ✅ Error handling and logging
- ✅ Returns actual complaint/tracking IDs

**Code Flow:**
```typescript
1. Determine report type (safety vs complaint)
2. For safety reports:
   - Parse multiple categories from comma-separated string
   - Serialize people involved to JSON
   - Serialize evidence files to JSON
   - INSERT into safety_reports table
3. Return complaint ID and tracking ID
```

### 3. List Complaints Route (`backend/trpc/routes/complaints/list/route.ts`)

**Changes:**
- ✅ Queries both `safety_reports` and `complaints` tables
- ✅ Combines and sorts by date
- ✅ Parses JSON fields (categories, evidence)
- ✅ Returns unified format for frontend

**Features:**
- Fetches up to 100 most recent reports
- Handles mixed report types
- Graceful error handling (returns empty array on error)
- Proper evidence counting

### 4. Get Complaint Route (`backend/trpc/routes/complaints/get/route.ts`)

**Changes:**
- ✅ Routes to correct table based on ID prefix (SAFE- vs COMP-)
- ✅ Fetches full report details from database
- ✅ Parses all JSON fields
- ✅ Returns complete report structure

### 5. PDF Generation Route (`backend/trpc/routes/complaints/generate-pdf/route.ts`)

**Changes:**
- ✅ Queries database for report data
- ✅ Generates PDF based on actual report content
- ✅ Different templates for safety vs POSH complaints
- ✅ Includes all report details

**Generated PDF Includes:**
- Report ID and Tracking ID
- All incident details
- Safety categories
- Severity level
- Person involved
- Full description

### 6. File Upload Route (`backend/trpc/routes/files/upload/route.ts`)

**Changes:**
- ✅ Added database client integration (prepared for storage)
- ✅ Proper error handling
- ✅ File metadata structure ready for cloud storage integration

---

## Database Migration Steps

### Step 1: Run the Migration Script
```bash
# Connect to your MySQL database
mysql -u your_username -p your_database

# Run the migration
source backend/db/add-safety-reports.sql
```

### Step 2: Verify Tables Were Created
```sql
SHOW TABLES LIKE '%safety%';
-- Should show: safety_reports, safety_report_timeline

DESC safety_reports;
-- Verify all columns exist
```

### Step 3: Check Default Organization
```sql
SELECT * FROM organizations WHERE id = '00000000-0000-0000-0000-000000000001';
-- Should return the default organization
```

---

## Testing Steps

### Test 1: Submit a Safety Report

1. **Navigate to Report Flow**
   - Go to Report section
   - Select "Safety Report" type

2. **Fill Out Form**
   - Select multiple safety categories (e.g., Fall Protection, PPE)
   - Enter title: "Test Safety Incident"
   - Enter description (detailed)
   - Enter location: "Building A, Floor 2"
   - Select date and time
   - Set severity: Medium
   - Optionally add person involved
   - Upload evidence files

3. **Submit and Verify**
   - Click Submit
   - Note the Report ID (e.g., SAFE-1234567890)
   - Note the Tracking ID (e.g., TRACK-ABC1234)

4. **Verify in Database**
   ```sql
   SELECT * FROM safety_reports 
   WHERE report_id = 'SAFE-1234567890';
   
   -- Check categories
   SELECT JSON_EXTRACT(categories, '$') 
   FROM safety_reports 
   WHERE report_id = 'SAFE-1234567890';
   
   -- Check evidence
   SELECT JSON_EXTRACT(evidence_files, '$') 
   FROM safety_reports 
   WHERE report_id = 'SAFE-1234567890';
   ```

### Test 2: View Reports in Admin Dashboard

1. **Login as Admin**
2. **Navigate to Reports/Cases Section**
3. **Verify:**
   - Safety report appears in list
   - All categories are visible
   - Evidence count is correct
   - Status shows as "pending"

### Test 3: View Report Details

1. **Click on a report**
2. **Verify All Fields Display:**
   - ✓ Title
   - ✓ Description
   - ✓ Location
   - ✓ Date and Time
   - ✓ Categories (all selected ones)
   - ✓ Severity badge
   - ✓ Person involved
   - ✓ Evidence files list
   - ✓ Status

### Test 4: Generate PDF Report

1. **Open report details**
2. **Click "Generate PDF" or similar action**
3. **Verify PDF Contains:**
   - Correct Report ID
   - Tracking ID
   - All incident details
   - Safety categories
   - Description
   - Proper formatting

### Test 5: File Upload

1. **During report submission, upload files:**
   - Image (JPG/PNG)
   - Document (PDF)
   - Video (MP4) - if supported

2. **Verify:**
   - Upload progress shows
   - Success checkmark appears
   - File appears in evidence list
   - Can remove file before submission

3. **After Submission:**
   - Check database for evidence_files JSON
   - Verify cloudUrl is stored

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend Form                         │
│  (type.tsx, details.tsx, people.tsx, evidence.tsx)          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                   ComplaintContext                           │
│              (stores form data in state)                     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼ (on submit)
┌─────────────────────────────────────────────────────────────┐
│              review.tsx (Submit Button)                      │
│        Calls: trpc.complaints.create.useMutation()           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│     Backend: complaints/create/route.ts                      │
│                                                              │
│  1. Receives data with reportType, categories, etc.         │
│  2. Generates SAFE-xxx or COMP-xxx ID                       │
│  3. Generates TRACK-xxx tracking ID                         │
│  4. Determines if safety or POSH complaint                  │
│  5. Serializes JSON fields                                  │
│  6. INSERT INTO database                                    │
│  7. Returns success with IDs                                │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    MySQL Database                            │
│                                                              │
│  Tables:                                                     │
│  - safety_reports (for safety incidents)                    │
│  - complaints (for POSH complaints)                         │
│  - safety_report_timeline (activity log)                    │
└─────────────────────────────────────────────────────────────┘
```

---

## Fields Mapping

### Frontend → Backend → Database

| Frontend Field | Context Property | Backend Input | Database Column |
|---------------|------------------|---------------|-----------------|
| Report Type | reportType | reportType | (determines table) |
| Categories | safetyCategories[] | categoryId, categoryName | categories (JSON) |
| Title | title | title | title |
| Description | description | description | description |
| Location | location | location | location |
| Date | date | date | incident_date |
| Time | time | time | incident_time |
| Severity | severity | severity | severity |
| Person Involved | personInvolved | personInvolved | person_involved |
| Anonymous | isAnonymous | isAnonymous | is_anonymous |
| User Name | userName | userName | reporter_name |
| People | people[] | people[] | people_involved (JSON) |
| Evidence | files[] | evidence[] | evidence_files (JSON) |

---

## Important Notes

### JSON Field Storage

The following fields are stored as JSON in the database:

1. **categories** - Array of {id, name}
   ```json
   [
     {"id": "fall-protection", "name": "Fall Protection"},
     {"id": "ppe", "name": "Personal Protective Equipment (PPE)"}
   ]
   ```

2. **people_involved** - Array of person objects
   ```json
   [
     {
       "name": "John Doe",
       "role": "Operator",
       "department": "Manufacturing",
       "location": "Plant A"
     }
   ]
   ```

3. **evidence_files** - Array of file metadata
   ```json
   [
     {
       "name": "incident_photo.jpg",
       "size": "2.5MB",
       "url": "https://storage.example.com/files/xxx"
     }
   ]
   ```

### Status Values

Safety reports use these statuses:
- `pending` - Initial submission
- `acknowledged` - Admin has seen it
- `under_investigation` - Investigation in progress
- `resolved` - Investigation complete
- `closed` - Case closed

### ID Format

- Safety Reports: `SAFE-{timestamp}`
- POSH Complaints: `COMP-{timestamp}`
- Tracking IDs: `TRACK-{random}`

---

## Known Limitations

1. **File Storage**: Files are currently logged but not uploaded to cloud storage (S3, etc.)
   - Evidence metadata is stored, but actual files need cloud integration
   
2. **POSH Complaints**: The create route has a placeholder for POSH complaints
   - Need to implement similar INSERT logic for complaints table

3. **File Size**: Web uploads encrypt files client-side, increasing size
   - Consider server-side encryption for large files

4. **Validation**: Database has minimal constraints
   - Add more business logic validation in backend

---

## Next Steps

1. **Implement Cloud File Storage**
   - Integrate AWS S3 or similar
   - Update file upload route
   - Store actual file data

2. **Complete POSH Complaint Flow**
   - Add INSERT logic for complaints table
   - Map POSH-specific fields

3. **Add Investigation Workflow**
   - Create routes for assigning investigators
   - Update status transitions
   - Timeline tracking

4. **Admin Dashboard Integration**
   - Ensure admin screens use new endpoints
   - Add filters and search
   - Status update controls

5. **Testing**
   - Write integration tests
   - Test all report types
   - Verify data persistence

---

## Support

If issues persist:

1. Check backend logs for database errors
2. Verify MySQL connection is active
3. Ensure migration script ran successfully
4. Check that .env has correct database credentials
5. Verify organizationId exists in organizations table
