# POSH Case Management Implementation Guide

Complete backend implementation for Sexual Harassment of Women at Workplace (POSH) Act, 2013 compliance.

## 🎯 Overview

This implementation provides a fully compliant POSH case management system with:
- Complete database schema (PostgreSQL)
- Type-safe tRPC API endpoints
- Automated SLA tracking
- Audit trail
- Legal compliance checks

## 📊 Database Schema

### Core Tables Created
1. **organizations** - Organization master data
2. **icc_committees** - Internal Complaints Committee
3. **icc_members** - Committee member details
4. **aggrieved_women** - Complainant records
5. **complaints** - Main complaint records
6. **complaint_timeline** - Event tracking
7. **inquiries** - Investigation records
8. **actions_taken** - Disciplinary actions
9. **interim_relief** - Section 12 relief measures
10. **conciliation** - Section 10 conciliation records
11. **annual_reports** - Section 21 reporting
12. **awareness_programs** - Section 19 training
13. **policy_displays** - Policy display compliance
14. **evidence_files** - Secure file storage
15. **audit_logs** - Complete audit trail
16. **false_complaint_actions** - Section 14 actions

### Legal Constraints Implemented
✅ ICC must have ≥4 members (1 PO + 2 employee + 1 external)  
✅ ≥50% women members required  
✅ Presiding Officer must be senior-level woman  
✅ External member must have experience in women's issues  
✅ Acknowledgment within 7 days (Section 9)  
✅ Inquiry completion within 90 days (Section 11)  
✅ Action implementation within 60 days (Section 13)  
✅ No monetary settlement in conciliation (Section 10)  

## 🔌 API Endpoints

### POSH Complaint Management

#### 1. Create Complaint
```typescript
trpc.posh.createComplaint.mutate({
  organization_id: "org-uuid",
  is_anonymous: false,
  aggrieved_woman: {
    name: "Jane Doe",
    email: "jane@example.com",
    department: "Engineering",
    // ... other fields
  },
  filing_mode: "email",
  incident_date: "2024-01-15",
  incident_location: "Office Conference Room",
  harassment_type: "sexually_coloured_remarks",
  respondent_name: "John Smith",
  description: "Detailed description (min 100 chars)...",
  severity: "major",
});
```

**Returns:**
```typescript
{
  success: true,
  complaint_id: "POSH/HYD/2024/0001",
  tracking_id: "ANON-HYD-2024-ABC123", // if anonymous
  message: "Complaint filed successfully..."
}
```

#### 2. List Complaints
```typescript
trpc.posh.listComplaints.query({
  organization_id: "org-uuid",
  status: "under_inquiry",
  severity: "major",
  from_date: "2024-01-01",
  limit: 50,
  offset: 0,
});
```

#### 3. Get Complaint Details
```typescript
trpc.posh.getComplaint.query({
  complaint_id: "POSH/HYD/2024/0001",
  tracking_id: "ANON-HYD-2024-ABC123", // for anonymous complaints
});
```

**Returns:**
```typescript
{
  complaint: { /* full complaint details */ },
  timeline: [/* event history */],
  inquiry: { /* inquiry details if exists */ },
  actions: [/* actions taken */]
}
```

#### 4. Acknowledge Complaint
```typescript
trpc.posh.acknowledgeComplaint.mutate({
  complaint_id: "POSH/HYD/2024/0001",
  acknowledged_by: "icc-member-uuid",
  notes: "Complaint acknowledged by ICC",
});
```

**Returns SLA status:** `is_within_sla: boolean` (≤7 days)

#### 5. Start Inquiry
```typescript
trpc.posh.startInquiry.mutate({
  complaint_id: "POSH/HYD/2024/0001",
  committee_member_ids: ["member-1", "member-2", "member-3"],
  started_by: "presiding-officer-uuid",
  notes: "Inquiry committee formed",
});
```

**Auto-calculates:** 90-day completion deadline

#### 6. Update Inquiry Findings
```typescript
trpc.posh.updateInquiryFindings.mutate({
  complaint_id: "POSH/HYD/2024/0001",
  findings: "substantiated",
  recommendations: "Detailed recommendations...",
  recommended_action: "Action to be taken...",
  inquiry_report_file_id: "file-uuid",
  updated_by: "icc-member-uuid",
});
```

**Returns SLA status:** `is_within_sla: boolean` (≤90 days)

#### 7. Take Action
```typescript
trpc.posh.takeAction.mutate({
  complaint_id: "POSH/HYD/2024/0001",
  action_category: "against_respondent",
  action_type: "written_apology",
  approved_by: "authorized-person-uuid",
  implementation_details: "Action implementation details...",
  implementation_proof_file_id: "file-uuid",
});
```

**Validates:** 
- Only after inquiry completion
- Findings must match action category
- Returns implementation SLA status (≤60 days)

#### 8. Get SLA Dashboard
```typescript
trpc.posh.getSLADashboard.query({
  organization_id: "org-uuid",
});
```

**Returns:**
```typescript
{
  summary: {
    total_active: 15,
    overdue_acknowledgments: 2,
    overdue_inquiries: 1,
    pending_actions: 3,
    on_track: 9
  },
  severity_breakdown: { severe: 3, major: 5, moderate: 4, minor: 3 },
  status_breakdown: { /* status counts */ },
  complaints: [
    {
      complaint_id: "POSH/HYD/2024/0001",
      status: "under_inquiry",
      days_since_filing: 45,
      sla_status: "on_track",
      sla_indicator: { color: "green", label: "On Track" }
    }
    // ...
  ],
  alerts: [
    { type: "critical", message: "2 complaint(s) awaiting acknowledgment (>7 days)" }
  ]
}
```

## 🎨 SLA Status Indicators

### Color Coding
- 🟢 **Green (On Track)**: Within all SLA deadlines
- 🟡 **Amber (Action Pending)**: Inquiry completed, action implementation pending
- 🔴 **Red (Overdue)**: 
  - Acknowledgment >7 days
  - Inquiry >90 days from filing

### Status Transitions
```
submitted → acknowledged → under_inquiry → inquiry_completed → 
action_recommended → action_taken → closed
```

## 🔐 Security Features

### 1. Anonymous Complaints
- Generates unique tracking ID
- PII not stored in aggrieved_woman table
- Tracking ID required for all queries

### 2. Audit Trail
Every action logged with:
- User ID
- Table name and record ID
- Old/new values
- Timestamp, IP, user agent
- Sensitive data flag

### 3. Access Controls
- Protected procedures require authentication
- Role-based access checks (implement in context)
- Data access segregation by case

## 📝 Database Setup

### 1. Create Database
```bash
createdb posh_compliance
```

### 2. Run Schema
```bash
psql posh_compliance < backend/db/schema.sql
```

### 3. Load Mock Data (Optional)
```bash
psql posh_compliance < backend/db/mock-data.sql
```

## 🔄 Integration with Frontend

### Using in React Components
```typescript
import { trpc } from '@/lib/trpc';

function ComplaintsList() {
  const { data, isLoading } = trpc.posh.listComplaints.useQuery({
    organization_id: orgId,
    status: 'under_inquiry',
  });

  const createMutation = trpc.posh.createComplaint.useMutation({
    onSuccess: (result) => {
      alert(`Complaint filed: ${result.complaint_id}`);
    }
  });

  return (
    // ... UI implementation
  );
}
```

### Using Outside React
```typescript
import { trpcClient } from '@/lib/trpc';

async function fileComplaint(data) {
  const result = await trpcClient.posh.createComplaint.mutate(data);
  return result;
}
```

## 📊 Compliance Reports

### Annual Report (Section 21)
Query the `annual_reports` table for district officer submission:
- Total complaints received/disposed/pending
- Cases beyond 90 days
- Actions taken summary
- Training conducted

### ICC Composition Check
Use the `v_icc_compliance` view to validate:
- Member count ≥4
- Women members ≥50%
- One presiding officer
- Term expiry tracking

### SLA Compliance
Use the `v_active_complaints_sla` view for monitoring:
- Days since filing
- Acknowledgment status
- Inquiry status
- Action implementation status

## 🎯 Next Steps

### For Production Deployment:

1. **Replace Mock DB with Actual PostgreSQL**
   ```typescript
   // In backend/db/client.ts
   import { Pool } from 'pg';
   const pool = new Pool({ connectionString: process.env.DATABASE_URL });
   ```

2. **Add Authentication Context**
   ```typescript
   // In backend/trpc/create-context.ts
   // Implement JWT verification
   // Extract user roles and permissions
   ```

3. **Implement Email/SMS Notifications**
   - Acknowledgment notifications
   - Inquiry deadline reminders
   - Action completion confirmations

4. **Add File Upload Integration**
   - Evidence files encryption
   - Cloud storage (S3/GCS)
   - Chain of custody tracking

5. **Generate PDF Reports**
   - Complaint summary
   - Inquiry reports
   - Annual reports

6. **Set Up Scheduled Jobs**
   - Daily SLA checks
   - Email overdue alerts
   - Auto-generate annual reports

## 📋 Testing

### Unit Tests
```typescript
// Test SLA calculations
expect(daysSinceFiling(filingDate)).toBe(7);
expect(isAcknowledgmentOverdue(complaint)).toBe(false);

// Test complaint ID generation
expect(generateComplaintId("HYD", 2024)).toMatch(/POSH\/HYD\/2024\/\d{4}/);
```

### Integration Tests
```typescript
// Test complete workflow
1. Create complaint
2. Acknowledge within 7 days
3. Start inquiry
4. Complete inquiry within 90 days
5. Take action within 60 days
6. Verify audit logs
```

## 🚨 Important Compliance Notes

⚠️ **Legal Requirements:**
- All timestamps in IST (Indian Standard Time)
- Maintain confidentiality of complainant identity
- Store physical records for 7 years minimum
- Report to District Officer annually
- Display policy at conspicuous places
- Conduct awareness programs regularly

⚠️ **Data Protection:**
- Encrypt PII at rest and in transit
- Implement role-based access
- Log all data access
- Regular security audits
- GDPR/Data Protection Act compliance

## 📞 Support

For implementation assistance:
- Database schema: `backend/db/schema.sql`
- Type definitions: `backend/db/types.ts`
- API routes: `backend/trpc/routes/posh/`
- Mock data: `backend/db/mock-data.sql`

---

**Version:** 1.0  
**Last Updated:** 2025  
**Compliance:** POSH Act 2013 + Rules 2013
