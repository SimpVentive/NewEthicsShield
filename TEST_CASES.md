# EthicsShield - Comprehensive Test Case Document

## Document Information
- **Project**: EthicsShield - POSH Compliance Management Platform
- **Version**: 1.0
- **Last Updated**: January 2025
- **Test Environment**: iOS, Android, Web
- **Testing Type**: Functional, Integration, End-to-End, Security

---

## Table of Contents
1. [Authentication & Authorization](#1-authentication--authorization)
2. [Multi-Language Support](#2-multi-language-support)
3. [Complaint Filing Workflow](#3-complaint-filing-workflow)
4. [Dashboard & Complaint Tracking](#4-dashboard--complaint-tracking)
5. [Learning & Certification Module](#5-learning--certification-module)
6. [Admin Authentication](#6-admin-authentication)
7. [Admin Case Management](#7-admin-case-management)
8. [ICC Committee Management](#8-icc-committee-management)
9. [Investigation Workflow](#9-investigation-workflow)
10. [Conciliation Management](#10-conciliation-management)
11. [Interim Relief](#11-interim-relief)
12. [Actions Taken](#12-actions-taken)
13. [Executive Dashboards](#13-executive-dashboards)
14. [Annual Reports](#14-annual-reports)
15. [Audit Logs](#15-audit-logs)
16. [File Upload & Security](#16-file-upload--security)
17. [Notifications & SLA Tracking](#17-notifications--sla-tracking)
18. [Cross-Platform Compatibility](#18-cross-platform-compatibility)
19. [Performance & Load Testing](#19-performance--load-testing)
20. [Security Testing](#20-security-testing)

---

## 1. Authentication & Authorization

### 1.1 Employee Authentication

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| AUTH-001 | Employee login with valid credentials | 1. Open app<br>2. Select "Employee"<br>3. Enter valid email/password<br>4. Click Login | User successfully logged in, redirected to dashboard | High | |
| AUTH-002 | Employee login with invalid credentials | 1. Open app<br>2. Select "Employee"<br>3. Enter invalid email/password<br>4. Click Login | Error message displayed, login fails | High | |
| AUTH-003 | Employee login with 2FA enabled | 1. Login with credentials<br>2. Enter OTP sent to registered device<br>3. Submit OTP | Successfully authenticated with 2FA | High | |
| AUTH-004 | Employee forgot password flow | 1. Click "Forgot Password"<br>2. Enter registered email<br>3. Check email<br>4. Click reset link<br>5. Set new password | Password reset successfully | Medium | |
| AUTH-005 | Employee session timeout | 1. Login successfully<br>2. Keep app idle for 30 minutes<br>3. Try to perform action | Session expired, redirected to login | Medium | |
| AUTH-006 | Employee logout | 1. Login successfully<br>2. Navigate to settings<br>3. Click Logout | Successfully logged out, redirected to welcome screen | High | |

### 1.2 Contractor/Customer/Ex-Employee Authentication (OTP-based)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| AUTH-101 | OTP authentication with valid phone | 1. Select "Contractor"<br>2. Enter valid phone number<br>3. Click "Send OTP"<br>4. Enter received OTP<br>5. Submit | Successfully authenticated, redirected to complaint filing | High | |
| AUTH-102 | OTP authentication with invalid phone | 1. Select "Contractor"<br>2. Enter invalid phone number<br>3. Click "Send OTP" | Error message: Invalid phone number | High | |
| AUTH-103 | OTP resend functionality | 1. Request OTP<br>2. Wait 30 seconds<br>3. Click "Resend OTP" | New OTP sent, previous OTP invalidated | Medium | |
| AUTH-104 | OTP expiration (5 minutes) | 1. Request OTP<br>2. Wait 6 minutes<br>3. Enter OTP | Error: OTP expired, please request new OTP | Medium | |
| AUTH-105 | OTP max retry limit (3 attempts) | 1. Request OTP<br>2. Enter wrong OTP 3 times | Account locked for 15 minutes | High | |

### 1.3 Admin Authentication

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| AUTH-201 | Admin login with role: CEO | 1. Navigate to /admin-login<br>2. Enter CEO credentials<br>3. Complete 2FA | Logged in, redirected to CEO dashboard | High | |
| AUTH-202 | Admin login with role: CHRO | 1. Navigate to /admin-login<br>2. Enter CHRO credentials<br>3. Complete 2FA | Logged in, redirected to CHRO dashboard | High | |
| AUTH-203 | Admin login with role: Legal | 1. Navigate to /admin-login<br>2. Enter Legal credentials<br>3. Complete 2FA | Logged in, redirected to Legal dashboard | High | |
| AUTH-204 | Admin login with role: ICC Member | 1. Navigate to /admin-login<br>2. Enter ICC member credentials | Logged in, access to assigned cases only | High | |
| AUTH-205 | Admin access control verification | 1. Login as ICC Member<br>2. Try to access CEO dashboard URL | Access denied, error message displayed | High | |

---

## 2. Multi-Language Support

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LANG-001 | Switch language to Hindi | 1. Open app<br>2. Click language switcher<br>3. Select "हिंदी" | All UI text changes to Hindi | High | |
| LANG-002 | Switch language to Telugu | 1. Open app<br>2. Click language switcher<br>3. Select "తెలుగు" | All UI text changes to Telugu | High | |
| LANG-003 | Language persistence after logout | 1. Change language to Hindi<br>2. Logout<br>3. Login again | Language remains Hindi | Medium | |
| LANG-004 | Language in error messages | 1. Set language to Telugu<br>2. Trigger validation error | Error message displayed in Telugu | Medium | |
| LANG-005 | Language in notifications | 1. Set language to Hindi<br>2. Receive status update notification | Notification text in Hindi | Medium | |
| LANG-006 | Language in PDF reports | 1. Set language to Telugu<br>2. Download complaint summary PDF | PDF content in Telugu | Low | |

---

## 3. Complaint Filing Workflow

### 3.1 Welcome Screen

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-001 | View welcome screen information | 1. Navigate to /welcome | Important information displayed with confidentiality assurance | Medium | |
| CF-002 | Navigate to complaint type selection | 1. On welcome screen<br>2. Click "Start Filing Complaint" | Navigated to type selection screen | High | |

### 3.2 Complaint Type Selection

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-101 | Select POSH category | 1. On type selection screen<br>2. Click "Harassment/Discrimination"<br>3. Select "Sexual Harassment" | Category and sub-category selected, breadcrumb updated | High | |
| CF-102 | Select Financial Misconduct category | 1. Click "Financial Misconduct"<br>2. Select "Fraud" | Category selected, navigated to details page | High | |
| CF-103 | View all 6 complaint categories | 1. Scroll through category list | All categories visible: Financial, Harassment, Safety, Data Privacy, Corruption, Others | High | |
| CF-104 | Category color coding verification | 1. View all categories | Each category has distinct color | Low | |

### 3.3 Incident Details

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-201 | Enter incident date (past date) | 1. Select date picker<br>2. Choose date in past<br>3. Proceed | Date accepted | High | |
| CF-202 | Enter incident date (future date) | 1. Select date picker<br>2. Choose future date<br>3. Proceed | Error: Cannot select future date | High | |
| CF-203 | Enter incident time | 1. Select time picker<br>2. Choose time<br>3. Proceed | Time accepted | Medium | |
| CF-204 | Enter incident location (min 5 characters) | 1. Type "Ab"<br>2. Try to proceed | Error: Location must be at least 5 characters | High | |
| CF-205 | Select harassment type | 1. Choose "Physical contact"<br>2. Proceed | Harassment type selected | High | |
| CF-206 | Enter description (less than 100 words) | 1. Type 50 words<br>2. Try to proceed | Error: Description must be at least 100 words | High | |
| CF-207 | Enter description (100+ words) | 1. Type 150 words<br>2. Proceed | Description accepted, moved to next step | High | |
| CF-208 | Mark as repeat incident | 1. Check "Repeat Incident"<br>2. Enter previous incident details<br>3. Proceed | Previous incident field enabled, data saved | Medium | |
| CF-209 | Select severity level | 1. Choose "Severe"<br>2. Proceed | Severity selected | Medium | |

### 3.4 People Involved

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-301 | Enter respondent details | 1. Enter respondent name<br>2. Enter designation<br>3. Enter department<br>4. Select relation<br>5. Proceed | All respondent details saved | High | |
| CF-302 | Add single witness | 1. Click "Add Witness"<br>2. Enter witness name and contact<br>3. Proceed | Witness added to list | Medium | |
| CF-303 | Add multiple witnesses (up to 5) | 1. Add 5 witnesses<br>2. Try to add 6th witness | Max 5 witnesses allowed, error shown | Medium | |
| CF-304 | Remove witness | 1. Add 2 witnesses<br>2. Click remove on 1st witness | Witness removed from list | Medium | |
| CF-305 | Require support person | 1. Check "I require a support person"<br>2. Proceed | Support person requirement recorded | Medium | |

### 3.5 Evidence Upload

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-401 | Upload single PDF file | 1. Click "Upload Evidence"<br>2. Select PDF file (5MB)<br>3. Wait for upload | File uploaded, encrypted, progress shown | High | |
| CF-402 | Upload multiple files (10 files) | 1. Upload 10 files<br>2. Try to upload 11th file | Max 10 files allowed, error shown | High | |
| CF-403 | Upload file exceeding 10MB | 1. Select file > 10MB<br>2. Try to upload | Error: File size exceeds 10MB | High | |
| CF-404 | Upload unsupported file type (.exe) | 1. Select .exe file<br>2. Try to upload | Error: Unsupported file type | High | |
| CF-405 | Remove uploaded file | 1. Upload file<br>2. Click remove button | File removed from list | Medium | |
| CF-406 | Retry failed upload | 1. Simulate network failure<br>2. Upload file (fails)<br>3. Click retry | Upload retried, completes successfully | Medium | |
| CF-407 | Upload image and verify preview | 1. Upload JPG file<br>2. Check preview | Image preview displayed | Low | |
| CF-408 | Proceed without uploading evidence | 1. Skip evidence upload<br>2. Click Next | Warning shown, but allowed to proceed | Medium | |

### 3.6 Review & Submit

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-501 | Review all entered information | 1. Navigate to review page<br>2. Verify all sections | All entered data displayed correctly | High | |
| CF-502 | Edit from review page | 1. On review page<br>2. Click "Edit" on Details section<br>3. Modify data<br>4. Return to review | Changes reflected in review | Medium | |
| CF-503 | Submit identified complaint | 1. Uncheck "File anonymously"<br>2. Accept terms<br>3. Click Submit | Complaint submitted with complainant identity | High | |
| CF-504 | Submit anonymous complaint | 1. Check "File anonymously"<br>2. Accept terms<br>3. Click Submit | Complaint submitted anonymously, tracking ID generated | High | |
| CF-505 | Submit without accepting terms | 1. Leave terms unchecked<br>2. Click Submit | Error: Must accept terms to proceed | High | |
| CF-506 | Complaint ID generation format | 1. Submit complaint<br>2. Check generated ID | Format: POSH/LOCATION/YYYY/0001 | Medium | |

### 3.7 Success Page

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CF-601 | View complaint reference number | 1. After submission<br>2. View success page | Unique reference number displayed prominently | High | |
| CF-602 | View expected timeline | 1. On success page<br>2. Check timeline section | Acknowledgment: 48hrs, Investigation: 7-14 days shown | Medium | |
| CF-603 | Enable email notifications | 1. Toggle "Email updates" ON<br>2. Save preferences | Email notifications enabled | High | |
| CF-604 | Enable SMS notifications | 1. Toggle "SMS updates" ON<br>2. Save preferences | SMS notifications enabled | High | |
| CF-605 | Download complaint summary PDF | 1. Click "Download Summary"<br>2. Check downloaded file | PDF with complaint details downloaded | Medium | |
| CF-606 | Navigate to dashboard | 1. Click "Track Status"<br>2. Verify navigation | Redirected to dashboard with complaint visible | High | |

---

## 4. Dashboard & Complaint Tracking

### 4.1 Complainant Dashboard

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| DASH-001 | View all filed complaints | 1. Login as complainant<br>2. Navigate to dashboard | List of all complaints displayed | High | |
| DASH-002 | View complaint status indicators | 1. Check status badges | Color-coded: Red (Not Taken Up), Orange (Under Investigation), Green (Resolved), Gray (Closed) | High | |
| DASH-003 | Click on complaint to view details | 1. Click on any complaint card<br>2. View details | Complaint details page opened | High | |
| DASH-004 | Filter complaints by status | 1. Select "Under Investigation"<br>2. View filtered list | Only under investigation complaints shown | Medium | |
| DASH-005 | Sort complaints by date | 1. Click "Sort by Date"<br>2. View sorted list | Complaints sorted chronologically | Medium | |
| DASH-006 | View empty state (no complaints) | 1. Login as new user<br>2. View dashboard | Empty state with "File your first complaint" CTA | Low | |

### 4.2 Complaint Detail View

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| DASH-101 | View incident details | 1. Open complaint<br>2. View details section | Date, time, location, description shown | High | |
| DASH-102 | View people involved | 1. Scroll to people section | Respondent and witness details shown | High | |
| DASH-103 | View uploaded evidence | 1. Scroll to evidence section<br>2. Click on file | List of files, click opens/downloads file | High | |
| DASH-104 | View timeline/status updates | 1. Scroll to timeline section | Chronological timeline of status changes | High | |
| DASH-105 | Send message to committee | 1. Click "Send Message"<br>2. Type message<br>3. Submit | Message sent to secure mailbox | Medium | |
| DASH-106 | Download investigation report | 1. When status is "Resolved"<br>2. Click "Download Report" | Investigation report PDF downloaded | Medium | |

---

## 5. Learning & Certification Module

### 5.1 Policy Tab

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LEARN-001 | View POSH policy | 1. Navigate to Learning tab<br>2. Click Policy<br>3. View policy | Organization's POSH policy displayed | High | |
| LEARN-002 | Acknowledge policy | 1. Scroll to bottom<br>2. Click "I acknowledge"<br>3. Submit | Acknowledgment recorded with timestamp | High | |
| LEARN-003 | View policy version history | 1. Click "Version History" | List of policy versions with dates | Low | |

### 5.2 Learning Videos Tab

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LEARN-101 | View list of learning videos | 1. Click "Learning Videos" | List of available videos displayed | High | |
| LEARN-102 | Play video | 1. Click on video thumbnail<br>2. Video starts playing | Video plays with controls | High | |
| LEARN-103 | Track video progress | 1. Watch 50% of video<br>2. Close<br>3. Reopen | Video resumes from 50% position | Medium | |
| LEARN-104 | Complete video watching | 1. Watch video till end | Completion marked, checkmark shown | Medium | |

### 5.3 Quiz Tab

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LEARN-201 | Start quiz | 1. Click "Quiz" tab<br>2. Click "Start Quiz" | Quiz begins, first question shown | High | |
| LEARN-202 | Answer multiple choice question | 1. Select an option<br>2. Click Next | Answer recorded, next question shown | High | |
| LEARN-203 | Submit quiz (pass - >80%) | 1. Answer all questions correctly<br>2. Submit | Score > 80%, Pass message, certificate unlocked | High | |
| LEARN-204 | Submit quiz (fail - <80%) | 1. Answer 50% correctly<br>2. Submit | Score < 80%, Fail message, retry option shown | High | |
| LEARN-205 | Retry failed quiz | 1. After failing<br>2. Click "Retry"<br>3. Retake quiz | New quiz attempt begins | Medium | |
| LEARN-206 | View quiz score history | 1. Navigate to quiz history | List of all attempts with scores and dates | Low | |

### 5.4 Certification Tab

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LEARN-301 | View earned certificates | 1. Click "Certification" tab | List of earned certificates displayed | High | |
| LEARN-302 | Download certificate PDF | 1. Click "Download" on certificate<br>2. Open PDF | Certificate PDF with name, date, validity downloaded | High | |
| LEARN-303 | View certificate validity period | 1. Check certificate details | Validity period (e.g., 1 year) shown | Medium | |
| LEARN-304 | View expired certificates | 1. Check certificate status | Expired certificates marked with expiry date | Medium | |
| LEARN-305 | Generate new certificate (admin) | 1. Admin clicks "Generate Certificate"<br>2. Select user<br>3. Generate | Certificate generated and visible to user | High | |

---

## 6. Admin Authentication

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ADM-001 | Admin login from main app | 1. On welcome screen<br>2. Click "Admin Portal"<br>3. Redirected to /admin-login | Admin login page displayed | High | |
| ADM-002 | Admin 2FA authentication | 1. Enter admin credentials<br>2. Enter 2FA code<br>3. Submit | Successfully authenticated | High | |
| ADM-003 | Admin invalid 2FA code | 1. Enter credentials<br>2. Enter wrong 2FA code | Error: Invalid 2FA code | High | |
| ADM-004 | Admin session management | 1. Login<br>2. Close browser<br>3. Reopen | Session persists for 8 hours | Medium | |

---

## 7. Admin Case Management

### 7.1 Cases List View

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CASE-001 | View all cases | 1. Admin login<br>2. Navigate to Cases | All complaints displayed in table/card view | High | |
| CASE-002 | Filter cases by status | 1. Select filter "Under Investigation"<br>2. Apply | Only under investigation cases shown | High | |
| CASE-003 | Filter cases by category (POSH) | 1. Select filter "POSH"<br>2. Apply | Only POSH complaints shown | High | |
| CASE-004 | Filter cases by date range | 1. Select start date: Jan 1<br>2. Select end date: Jan 31<br>3. Apply | Cases within date range shown | Medium | |
| CASE-005 | Filter cases by severity | 1. Select "Severe"<br>2. Apply | Only severe cases shown | Medium | |
| CASE-006 | Search cases by complaint ID | 1. Enter complaint ID in search<br>2. Search | Matching case displayed | High | |
| CASE-007 | Search cases by respondent name | 1. Enter respondent name<br>2. Search | Cases with matching respondent shown | Medium | |
| CASE-008 | Export cases to Excel | 1. Apply filters<br>2. Click "Export"<br>3. Select Excel | Excel file with filtered cases downloaded | Medium | |
| CASE-009 | View case details from list | 1. Click on any case row<br>2. View details | Case detail page opened | High | |

### 7.2 Case Detail View (Admin)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CASE-101 | View complete case information | 1. Open case detail<br>2. View all sections | All case details visible: incident, people, evidence, timeline | High | |
| CASE-102 | Assign case to ICC committee | 1. Click "Assign Committee"<br>2. Select committee members<br>3. Assign | Case assigned, members notified | High | |
| CASE-103 | Update case status | 1. Click "Update Status"<br>2. Select new status<br>3. Save | Status updated, timeline entry created | High | |
| CASE-104 | Add internal notes | 1. Click "Add Note"<br>2. Type note<br>3. Save | Note added, visible to admins only | Medium | |
| CASE-105 | View evidence files | 1. Scroll to evidence<br>2. Click on file | File downloads/opens (decrypted) | High | |
| CASE-106 | View complainant details (if not anonymous) | 1. Check complainant section | Name, contact, department shown | High | |
| CASE-107 | View anonymous complainant (tracking ID only) | 1. Open anonymous case<br>2. Check complainant section | Only tracking ID shown, no personal details | High | |

### 7.3 Case Status Updates

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CASE-201 | Acknowledge complaint within 7 days | 1. Open new complaint<br>2. Click "Acknowledge"<br>3. Enter acknowledgment details<br>4. Submit | Status changed to "Acknowledged", email/SMS sent to complainant | High | |
| CASE-202 | Acknowledge complaint after 7 days | 1. Wait 8 days<br>2. Try to acknowledge | Warning: SLA breached, but acknowledgment allowed | High | |
| CASE-203 | Start inquiry | 1. Click "Start Inquiry"<br>2. Assign committee<br>3. Set inquiry start date<br>4. Submit | Status: "Under Inquiry", 90-day deadline calculated | High | |
| CASE-204 | Complete inquiry | 1. Click "Complete Inquiry"<br>2. Upload investigation report<br>3. Submit findings<br>4. Complete | Status: "Inquiry Completed" | High | |
| CASE-205 | Recommend action | 1. After inquiry completion<br>2. Click "Recommend Action"<br>3. Select action type<br>4. Submit | Status: "Action Recommended", 60-day deadline set | High | |
| CASE-206 | Implement action | 1. Click "Implement Action"<br>2. Upload proof<br>3. Submit | Status: "Action Taken", action implementation recorded | High | |
| CASE-207 | Close case | 1. After action implementation<br>2. Click "Close Case"<br>3. Add closure notes<br>4. Submit | Status: "Closed", both parties notified | High | |
| CASE-208 | Dismiss case | 1. Click "Dismiss Case"<br>2. Enter dismissal reason<br>3. Submit | Status: "Dismissed", case closed | Medium | |
| CASE-209 | Mark case as withdrawn | 1. Complainant requests withdrawal<br>2. Admin marks "Withdrawn"<br>3. Submit | Status: "Withdrawn", case closed | Medium | |

---

## 8. ICC Committee Management

### 8.1 Create Committee

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ICC-001 | Create new ICC committee | 1. Navigate to ICC Management<br>2. Click "Create Committee"<br>3. Enter details<br>4. Submit | Committee created | High | |
| ICC-002 | Add presiding officer (female, senior) | 1. Click "Add Member"<br>2. Select member type: Presiding Officer<br>3. Select female, senior employee<br>4. Add | Presiding officer added | High | |
| ICC-003 | Add internal members | 1. Add 2 internal members<br>2. Ensure at least 1 is female | Internal members added | High | |
| ICC-004 | Add external member from NGO | 1. Click "Add External Member"<br>2. Select member<br>3. Enter NGO name<br>4. Enter experience details<br>5. Upload profile/photo<br>6. Add | External member added with details | High | |
| ICC-005 | Search and add existing member | 1. Click "Add Member"<br>2. Search by name/employee ID<br>3. Select from results<br>4. Add | Member added from search results | Medium | |
| ICC-006 | Add new external member | 1. Click "Add External Member"<br>2. Click "Add New"<br>3. Fill profile form<br>4. Upload photo<br>5. Save | New external member created and added | High | |
| ICC-007 | Validate minimum 4 members | 1. Try to save committee with 3 members | Error: Minimum 4 members required | High | |
| ICC-008 | Validate 50% female members | 1. Add 4 members (all male)<br>2. Try to save | Error: At least 50% members must be female | High | |
| ICC-009 | Validate 1 presiding officer | 1. Add 2 presiding officers<br>2. Try to save | Error: Only 1 presiding officer allowed | High | |
| ICC-010 | Set constitution date and term (3 years) | 1. Set constitution date: Jan 1, 2025<br>2. Save | Term end date auto-set to Jan 1, 2028 | High | |

### 8.2 Manage Committee

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ICC-101 | View all committees | 1. Navigate to ICC Management | List of all committees with status | High | |
| ICC-102 | View committee composition | 1. Click on committee<br>2. View members | All members with roles displayed | High | |
| ICC-103 | Edit committee details | 1. Click "Edit"<br>2. Modify location<br>3. Save | Committee details updated | Medium | |
| ICC-104 | Remove member from committee | 1. Click "Remove" on member<br>2. Confirm | Member removed, composition revalidated | Medium | |
| ICC-105 | Replace committee member | 1. Remove existing member<br>2. Add new member<br>3. Save | Member replaced | Medium | |
| ICC-106 | Mark committee as expired (after 3 years) | 1. Committee reaches term end date<br>2. System auto-marks expired | Status: "Expired", alert shown to reconstitute | High | |
| ICC-107 | Reconstitute expired committee | 1. Click "Reconstitute"<br>2. Create new committee<br>3. Set new term | New committee created, old marked inactive | High | |
| ICC-108 | View member conflict declarations | 1. View member details<br>2. Check conflicts section | Conflict of interest declarations shown | Medium | |
| ICC-109 | Track member training completion | 1. View member details<br>2. Check training status | Training completion status and date shown | Medium | |

### 8.3 Member Search & Profile

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ICC-201 | Search member by name | 1. In add member dialog<br>2. Type member name<br>3. View results | Matching members displayed | High | |
| ICC-202 | Search member by employee ID | 1. Enter employee ID<br>2. Search | Exact match displayed | Medium | |
| ICC-203 | Filter by internal/external | 1. Select "External Members"<br>2. View filtered list | Only external members shown | Medium | |
| ICC-204 | View internal member profile | 1. Click on internal member<br>2. View profile | Employee details from HR system shown | High | |
| ICC-205 | View external member profile | 1. Click on external member<br>2. View profile | Uploaded profile with photo, NGO details shown | High | |
| ICC-206 | Upload external member photo | 1. Click "Upload Photo"<br>2. Select image<br>3. Upload | Photo uploaded and displayed | Medium | |
| ICC-207 | Upload external member profile document | 1. Click "Upload Profile"<br>2. Select PDF<br>3. Upload | Profile document uploaded | Medium | |

---

## 9. Investigation Workflow

### 9.1 Investigation Report - Section A: Case Information

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-001 | Auto-populate case ID | 1. Start investigation report<br>2. View Section A | Case ID auto-filled | High | |
| INV-002 | Set investigation period | 1. Set start date<br>2. Set end date<br>3. Save | Investigation period recorded | High | |
| INV-003 | View filing details | 1. View Section A | Filing date, mode, incident details shown | High | |

### 9.2 Section B: Initial Assessment

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-101 | Classify complaint | 1. Select complaint type<br>2. Save | Complaint classification recorded | High | |
| INV-102 | Write complaint summary | 1. Enter summary (max 500 words)<br>2. Save | Summary saved | High | |
| INV-103 | Assess severity | 1. Select severity level<br>2. Enter impact assessment<br>3. Save | Severity and impact recorded | High | |

### 9.3 Section C: Investigation Plan

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-201 | List key issues to investigate | 1. Add key issue<br>2. Add another<br>3. Save | List of key issues saved | High | |
| INV-202 | Create evidence collection plan | 1. Enter plan details<br>2. Save | Collection plan recorded | High | |
| INV-203 | List witnesses to examine | 1. Add witness names<br>2. Save | Witness list saved | High | |

### 9.4 Section D: Investigation

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-301 | Add evidence item | 1. Click "Add Evidence"<br>2. Enter description<br>3. Upload file<br>4. Save | Evidence item added with file | High | |
| INV-302 | Track evidence uploader | 1. Add evidence<br>2. View evidence list | Uploaded by name and date shown | Medium | |
| INV-303 | Record aggrieved statement | 1. Enter statement<br>2. Set recording date<br>3. Save | Statement recorded | High | |
| INV-304 | Record respondent statement | 1. Enter statement<br>2. Set recording date<br>3. Save | Statement recorded | High | |
| INV-305 | Record witness testimony | 1. Select witness<br>2. Enter testimony<br>3. Save | Testimony added to witness record | High | |
| INV-306 | Upload multiple documents | 1. Upload 5 documents<br>2. Add descriptions<br>3. Save | All documents with metadata saved | High | |

### 9.5 Section E: Findings

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-401 | Document undisputed facts | 1. Enter facts<br>2. Save | Undisputed facts recorded | High | |
| INV-402 | Document disputed facts | 1. Enter disputed/unsubstantiated issues<br>2. Save | Disputed facts recorded | High | |
| INV-403 | Analyze evidence | 1. Enter evidence analysis<br>2. Reference evidence items<br>3. Save | Analysis saved | High | |
| INV-404 | Conclude: Substantiated | 1. Select "Substantiated"<br>2. Enter conclusion details<br>3. Save | Finding: Substantiated recorded | High | |
| INV-405 | Conclude: Not Substantiated | 1. Select "Not Substantiated"<br>2. Enter reasons<br>3. Save | Finding: Not Substantiated recorded | High | |
| INV-406 | Conclude: Partially Substantiated | 1. Select "Partially Substantiated"<br>2. Enter details<br>3. Save | Finding: Partially Substantiated recorded | High | |

### 9.6 Section F: Recommendations

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-501 | Recommend remedial measures for complainant | 1. Enter remedial measures<br>2. Save | Measures recorded | High | |
| INV-502 | Recommend future compliance actions | 1. Enter compliance recommendations<br>2. Save | Recommendations saved | Medium | |
| INV-503 | Create monitoring plan | 1. Enter monitoring plan<br>2. Set review dates<br>3. Save | Monitoring plan recorded | Medium | |
| INV-504 | Recommend action against respondent | 1. Select action type (e.g., termination)<br>2. Enter justification<br>3. Save | Recommended action recorded | High | |

### 9.7 Section G: Committee Member Notes

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-601 | Add individual member observation | 1. Member adds note<br>2. Save | Note attributed to member | Medium | |
| INV-602 | Add dissenting opinion | 1. Member marks "Dissenting"<br>2. Enter opinion<br>3. Save | Dissenting opinion recorded | Medium | |

### 9.8 Section H: Case Closure

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-701 | Set case closure date | 1. Enter closure date<br>2. Save | Closure date recorded | High | |
| INV-702 | Record communication to complainant | 1. Set communication date<br>2. Save | Complainant communication date recorded | High | |
| INV-703 | Record communication to accused | 1. Set communication date<br>2. Save | Accused communication date recorded | High | |
| INV-704 | Add additional notes | 1. Enter notes on hearings<br>2. Save | Additional notes saved | Medium | |

### 9.9 PDF Report Generation

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INV-801 | Generate investigation report PDF | 1. Complete all sections<br>2. Click "Generate PDF"<br>3. Download | Comprehensive PDF with all sections generated | High | |
| INV-802 | Verify PDF formatting | 1. Open PDF<br>2. Check formatting | Professional layout, headers, page numbers present | Medium | |
| INV-803 | Verify PDF includes all evidence references | 1. Check evidence section in PDF | All evidence items with descriptions listed | High | |
| INV-804 | Verify PDF includes committee signatures | 1. Check signature section | Signature placeholders for all members present | Medium | |

---

## 10. Conciliation Management

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CONC-001 | Initiate conciliation request | 1. Case assigned<br>2. Click "Request Conciliation"<br>3. Submit | Conciliation request created | Medium | |
| CONC-002 | Verify both parties consent | 1. Send consent request to both parties<br>2. Both accept | Conciliation process starts | High | |
| CONC-003 | Reject conciliation (one party declines) | 1. Send consent request<br>2. One party declines | Conciliation rejected, inquiry proceeds | High | |
| CONC-004 | Record settlement terms (no monetary) | 1. Enter settlement terms<br>2. Ensure no monetary terms<br>3. Save | Settlement recorded | High | |
| CONC-005 | Attempt monetary settlement | 1. Enter settlement with "compensation"<br>2. Try to save | Error: Monetary settlement not allowed as per Section 10(2) | High | |
| CONC-006 | Successfully settle through conciliation | 1. Record settlement<br>2. Submit<br>3. Mark as settled | Case status: Settled, case closed | Medium | |
| CONC-007 | Monitor settlement compliance | 1. Set compliance checkpoints<br>2. Track compliance<br>3. Update status | Compliance status tracked | Low | |

---

## 11. Interim Relief

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| INT-001 | Request interim relief: Transfer | 1. Click "Request Interim Relief"<br>2. Select "Transfer of either party"<br>3. Enter details<br>4. Submit | Relief request created | High | |
| INT-002 | Request interim relief: Leave | 1. Select "Grant leave to complainant"<br>2. Enter duration<br>3. Submit | Leave relief requested | High | |
| INT-003 | Request interim relief: Restraining order | 1. Select "Restraining order"<br>2. Enter details<br>3. Submit | Restraining order requested | High | |
| INT-004 | Grant interim relief | 1. Admin reviews request<br>2. Click "Grant"<br>3. Set implementation date<br>4. Submit | Relief granted, status: Active | High | |
| INT-005 | Implement interim relief | 1. Click "Mark as Implemented"<br>2. Upload proof<br>3. Submit | Relief implemented, date recorded | High | |
| INT-006 | Revoke interim relief | 1. Click "Revoke"<br>2. Enter reason<br>3. Submit | Relief revoked, status: Revoked | Medium | |
| INT-007 | Track relief duration | 1. Set relief duration: 30 days<br>2. Monitor | Alert when duration expires | Medium | |

---

## 12. Actions Taken

### 12.1 Action Against Respondent

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ACT-001 | Recommend written apology | 1. Select "Against Respondent"<br>2. Choose "Written Apology"<br>3. Submit | Action recommended | High | |
| ACT-002 | Recommend warning | 1. Select "Warning"<br>2. Enter details<br>3. Submit | Warning action recommended | High | |
| ACT-003 | Recommend termination | 1. Select "Terminate Service"<br>2. Enter justification<br>3. Submit | Termination recommended | High | |
| ACT-004 | Recommend salary deduction | 1. Select "Deduction from Salary"<br>2. Enter amount<br>3. Submit | Salary deduction recommended | Medium | |
| ACT-005 | Approve recommended action | 1. CHRO/CEO reviews<br>2. Click "Approve"<br>3. Confirm | Action approved, 60-day implementation deadline set | High | |
| ACT-006 | Implement action within 60 days | 1. Complete action<br>2. Upload proof<br>3. Mark implemented | Action implemented, date recorded | High | |
| ACT-007 | Implement action after 60 days | 1. 61 days pass<br>2. Try to implement | Warning: SLA breached, but implementation allowed | High | |
| ACT-008 | Track action implementation | 1. View action status<br>2. Check timeline | Days remaining/overdue shown | Medium | |

### 12.2 Action Against Employer (if negligent)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ACT-101 | Recommend action against employer | 1. Select "Against Employer"<br>2. Enter negligence details<br>3. Recommend action<br>4. Submit | Employer action recommended | High | |
| ACT-102 | Implement employer action | 1. Approve<br>2. Implement corrective measures<br>3. Upload proof<br>4. Mark implemented | Employer action implemented | High | |

### 12.3 Action Against Complainant (if false complaint)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ACT-201 | Determine false complaint | 1. Inquiry concludes complaint is false<br>2. Mark "False Complaint"<br>3. Save | Complaint marked as false | High | |
| ACT-202 | Recommend action against complainant | 1. Select action type<br>2. Enter details as per Section 14<br>3. Submit | Action against complainant recommended | High | |
| ACT-203 | Implement action against complainant | 1. Approve<br>2. Implement penalty<br>3. Upload proof<br>4. Mark implemented | Penalty implemented | High | |

### 12.4 Appeal Management

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ACT-301 | File appeal against action | 1. Respondent clicks "File Appeal"<br>2. Enter grounds<br>3. Submit | Appeal filed, status updated | Medium | |
| ACT-302 | Review appeal | 1. Appeal committee reviews<br>2. Enter decision<br>3. Submit | Appeal decision recorded | Medium | |
| ACT-303 | Accept appeal | 1. Appeal accepted<br>2. Modify action<br>3. Update | Action modified as per appeal | Medium | |
| ACT-304 | Reject appeal | 1. Appeal rejected<br>2. Enter reasons<br>3. Confirm | Appeal rejected, original action stands | Medium | |

---

## 13. Executive Dashboards

### 13.1 CEO Dashboard

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CEO-001 | View total complaints metric | 1. Login as CEO<br>2. View dashboard | Total complaints count displayed | High | |
| CEO-002 | View pending investigations | 1. Check pending investigations metric | Count of cases under investigation shown | High | |
| CEO-003 | View closed cases | 1. Check closed cases metric | Count of closed cases shown | High | |
| CEO-004 | View SLA compliance rate | 1. Check compliance metric | Percentage compliance displayed (e.g., 93%) | High | |
| CEO-005 | View high-risk cases | 1. Check high-risk section | List of severe/overdue cases shown | High | |
| CEO-006 | View trend analysis chart | 1. Scroll to trends section | Month-over-month and year-over-year charts shown | Medium | |
| CEO-007 | View complaints by category chart | 1. Check category breakdown | Pie/bar chart with categories displayed | Medium | |
| CEO-008 | View time to resolution chart | 1. Check resolution time section | Bar chart showing average resolution time | Medium | |
| CEO-009 | View department-wise breakdown | 1. Check department section | Heatmap or table with department stats | Medium | |
| CEO-010 | View overdue cases alert | 1. Check alerts section | Cases exceeding 90 days highlighted in red | High | |
| CEO-011 | Drill down into total complaints | 1. Click on "Total Complaints" card<br>2. View details | Navigated to detailed breakdown page | High | |
| CEO-012 | Drill down by category | 1. Click on category in chart<br>2. View details | Filtered list of cases in that category | Medium | |
| CEO-013 | Drill down by age/pending time | 1. Click on age range<br>2. View details | Cases within age range shown | Medium | |
| CEO-014 | Drill down by location | 1. Click on location<br>2. View details | Cases from that location shown | Medium | |
| CEO-015 | Drill down by closure time | 1. Click on closure time range<br>2. View details | Cases with that closure time shown | Medium | |

### 13.2 CHRO Dashboard

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| CHRO-001 | View total employees count | 1. Login as CHRO<br>2. View dashboard | Total employees displayed | High | |
| CHRO-002 | View aggrieved women count | 1. Check complainants section | Count of aggrieved women shown | High | |
| CHRO-003 | View repeat offenders | 1. Check repeat offenders section | List of respondents with multiple complaints | High | |
| CHRO-004 | View department-wise incidents | 1. Check department section | Table with incidents per department | High | |
| CHRO-005 | View training completion rates | 1. Check training section | Percentage completion by department/role | High | |
| CHRO-006 | View anonymous vs identified ratio | 1. Check complaint types section | Pie chart showing ratio | Medium | |
| CHRO-007 | View respondent hierarchy analysis | 1. Check hierarchy section | Chart showing complaints by seniority level | Medium | |
| CHRO-008 | View department risk score | 1. Check risk section | Color-coded risk scores per department | Medium | |
| CHRO-009 | View training effectiveness | 1. Check training impact section | Correlation between training and complaint rates | Low | |
| CHRO-010 | Recommend transfer action | 1. Click on case<br>2. Click "Recommend Transfer"<br>3. Submit | Transfer recommendation sent to HR | Medium | |
| CHRO-011 | Track performance impact | 1. View respondent details<br>2. Check performance section | Performance ratings before/after incident shown | Low | |

### 13.3 Legal Dashboard

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LEG-001 | View statutory compliance score | 1. Login as Legal<br>2. View dashboard | Overall compliance percentage displayed | High | |
| LEG-002 | View SLA adherence percentage | 1. Check SLA section | Breakdown: Acknowledgment, Inquiry, Action adherence % | High | |
| LEG-003 | View legal exposure cases | 1. Check legal risk section | High-risk cases with potential legal consequences | High | |
| LEG-004 | View pending actions implementation | 1. Check actions section | Count of actions pending implementation | High | |
| LEG-005 | View appeal cases | 1. Check appeals section | List of active appeal cases | Medium | |
| LEG-006 | View cases beyond 90 days | 1. Check non-compliant section | List of cases breaching 90-day inquiry SLA | High | |
| LEG-007 | View unimplemented actions (beyond 60 days) | 1. Check action SLA section | List of actions breaching 60-day implementation SLA | High | |
| LEG-008 | View ICC composition issues | 1. Check committee compliance | Committees not meeting composition requirements | High | |
| LEG-009 | View missing annual reports | 1. Check reporting section | Years without submitted annual reports | High | |
| LEG-010 | View compliance calendar | 1. Check calendar section | Upcoming deadlines: reports, reconstitution, training | Medium | |
| LEG-011 | View external legal counsel cases | 1. Check external counsel section | Cases with external legal involvement | Medium | |
| LEG-012 | View district officer submissions pending | 1. Check submissions section | Reports pending submission to DO | High | |

### 13.4 Dashboard Drill-Down Functionality

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| DRILL-001 | Active cases drill-down | 1. Click "Active Cases" card<br>2. View breakdown | Cases by status, severity, age shown | High | |
| DRILL-002 | Resolved cases drill-down | 1. Click "Resolved Cases"<br>2. View details | Case type, time to close, action details, committee members shown | High | |
| DRILL-003 | Overdue cases drill-down | 1. Click "Overdue Cases"<br>2. View details | Case details, days overdue, assigned committee shown | High | |
| DRILL-004 | Individual case click navigation | 1. Click on specific case in list<br>2. Navigate | Redirected to case detail page | High | |
| DRILL-005 | Category filter from drill-down | 1. In drill-down view<br>2. Apply category filter | Results filtered by category | Medium | |
| DRILL-006 | Export drill-down results | 1. Apply filters in drill-down<br>2. Click "Export"<br>3. Download | Excel/PDF with filtered results downloaded | Medium | |

---

## 14. Annual Reports

### 14.1 Report Generation

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ANN-001 | Generate annual report | 1. Navigate to Annual Reports<br>2. Select financial year<br>3. Click "Generate Report" | Report generated with all required fields | High | |
| ANN-002 | Auto-compile total complaints | 1. Generate report<br>2. Check total complaints | Correct count for FY shown | High | |
| ANN-003 | Auto-compile disposed complaints | 1. Check disposed count | Correct count of closed cases shown | High | |
| ANN-004 | Auto-compile pending complaints | 1. Check pending count | Correct count of pending cases shown | High | |
| ANN-005 | Calculate pending (total - disposed) | 1. Verify calculation | Pending = Total - Disposed | High | |
| ANN-006 | List cases beyond 90 days | 1. Check non-compliant cases section | All cases beyond 90 days listed with reasons | High | |
| ANN-007 | Summarize nature of actions taken | 1. Check actions section | Summary: Terminations, Warnings, etc. with counts | High | |
| ANN-008 | List workshops conducted | 1. Check awareness programs section | Count and details of workshops | High | |
| ANN-009 | List employees trained | 1. Check training section | Total count of trained employees | High | |
| ANN-010 | Include ICC composition | 1. Check ICC section | Current ICC member details included | High | |
| ANN-011 | Generate NIL report | 1. For FY with zero complaints<br>2. Generate report<br>3. Check "NIL Report" | NIL report generated with zero values | Medium | |

### 14.2 Report Submission

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| ANN-101 | Export annual report as PDF | 1. Click "Export PDF"<br>2. Download | PDF with statutory format downloaded | High | |
| ANN-102 | Submit to district officer | 1. Click "Mark as Submitted"<br>2. Enter submission date<br>3. Upload acknowledgment<br>4. Submit | Submission recorded | High | |
| ANN-103 | Upload district officer acknowledgment | 1. Click "Upload Acknowledgment"<br>2. Select file<br>3. Upload | Acknowledgment file saved | Medium | |
| ANN-104 | View submission history | 1. Navigate to report history<br>2. View list | All past submissions with dates and status shown | Medium | |
| ANN-105 | Edit report before submission | 1. Generate report<br>2. Click "Edit"<br>3. Modify details<br>4. Save | Report updated | Medium | |
| ANN-106 | Lock report after submission | 1. Submit report<br>2. Try to edit | Error: Cannot edit submitted report | High | |

---

## 15. Audit Logs

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| AUD-001 | Log user login | 1. User logs in<br>2. Check audit logs | Login event with timestamp, IP, user agent logged | High | |
| AUD-002 | Log user logout | 1. User logs out<br>2. Check audit logs | Logout event logged | Medium | |
| AUD-003 | Log complaint creation | 1. Create complaint<br>2. Check audit logs | Complaint creation with complainant ID logged | High | |
| AUD-004 | Log status change | 1. Update case status<br>2. Check audit logs | Old status → New status change logged with user | High | |
| AUD-005 | Log file upload | 1. Upload evidence file<br>2. Check audit logs | File upload event with file name, size, user logged | High | |
| AUD-006 | Log file access | 1. Download/view evidence file<br>2. Check audit logs | File access event with user and timestamp logged | High | |
| AUD-007 | Log data modification | 1. Edit complaint details<br>2. Check audit logs | Old value → New value logged | High | |
| AUD-008 | Mark sensitive data access | 1. View complainant personal details<br>2. Check audit logs | Access logged with sensitive data flag | High | |
| AUD-009 | Filter audit logs by user | 1. Select user filter<br>2. Apply | Logs for that user shown | Medium | |
| AUD-010 | Filter audit logs by action type | 1. Select "Status Change"<br>2. Apply | Only status change logs shown | Medium | |
| AUD-011 | Filter audit logs by date range | 1. Select date range<br>2. Apply | Logs within range shown | Medium | |
| AUD-012 | Export audit logs | 1. Apply filters<br>2. Click "Export"<br>3. Download | Excel with audit logs downloaded | High | |
| AUD-013 | View audit log details | 1. Click on log entry<br>2. View details | Full details including old/new values, IP, user agent shown | Medium | |

---

## 16. File Upload & Security

### 16.1 File Upload Validation

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| FILE-001 | Upload PDF (5MB) | 1. Select PDF file<br>2. Upload | File accepted, upload starts | High | |
| FILE-002 | Upload Word document | 1. Select DOCX<br>2. Upload | File accepted | High | |
| FILE-003 | Upload Excel spreadsheet | 1. Select XLSX<br>2. Upload | File accepted | High | |
| FILE-004 | Upload image (JPG) | 1. Select JPG<br>2. Upload | File accepted, preview shown | High | |
| FILE-005 | Upload video (MP4) | 1. Select MP4<br>2. Upload | File accepted | Medium | |
| FILE-006 | Upload audio (MP3) | 1. Select MP3<br>2. Upload | File accepted | Medium | |
| FILE-007 | Upload executable (.exe) | 1. Select .exe file<br>2. Try to upload | Error: Unsupported file type | High | |
| FILE-008 | Upload file > 10MB | 1. Select 15MB file<br>2. Try to upload | Error: File size exceeds 10MB limit | High | |
| FILE-009 | Upload 11th file | 1. Upload 10 files<br>2. Try to upload 11th | Error: Maximum 10 files allowed | High | |
| FILE-010 | View file size formatting | 1. Upload files of various sizes<br>2. Check display | Sizes shown as: 1.50 MB, 250 KB, etc. | Low | |

### 16.2 File Encryption

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| FILE-101 | Encrypt file on web platform | 1. Upload file on web<br>2. Check encryption status | File encrypted with AES-GCM 256-bit | High | |
| FILE-102 | Generate unique IV per file | 1. Upload 2 files<br>2. Check IVs | Each file has different 12-byte IV | High | |
| FILE-103 | Export encryption key | 1. After encryption<br>2. Check key export | Key exported as JSON string | High | |
| FILE-104 | Store encrypted data as Base64 | 1. After encryption<br>2. Check stored format | Ciphertext and IV in Base64 format | High | |
| FILE-105 | Skip encryption on mobile (not supported) | 1. Upload file on mobile<br>2. Check process | File uploaded without client-side encryption | High | |

### 16.3 File Management

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| FILE-201 | View upload progress | 1. Upload large file<br>2. Watch progress | Progress bar updates 0% → 100% | High | |
| FILE-202 | View upload status: Uploading | 1. During upload<br>2. Check status | Status: "Uploading...", spinner shown | High | |
| FILE-203 | View upload status: Success | 1. After successful upload<br>2. Check status | Status: "Encrypted & uploaded", checkmark shown | High | |
| FILE-204 | View upload status: Error | 1. Simulate network failure<br>2. Check status | Status: "Upload failed", error icon shown | High | |
| FILE-205 | Remove file before upload completes | 1. Start upload<br>2. Click remove immediately | Upload cancelled, file removed | Medium | |
| FILE-206 | Remove file after successful upload | 1. Upload complete<br>2. Click remove | File removed from list | High | |
| FILE-207 | Retry failed upload | 1. Upload fails<br>2. Click "Retry" | Upload retried from beginning | High | |
| FILE-208 | Preview uploaded image | 1. Upload JPG<br>2. Check preview | Thumbnail preview displayed | Medium | |
| FILE-209 | No preview for documents | 1. Upload PDF<br>2. Check preview | PDF icon shown, no preview | Low | |

### 16.4 File Download & Access

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| FILE-301 | Download evidence file (admin) | 1. Admin clicks on file<br>2. Download | File decrypted and downloaded | High | |
| FILE-302 | Download evidence file (complainant) | 1. Complainant clicks own evidence<br>2. Download | File downloaded | High | |
| FILE-303 | Prevent unauthorized file access | 1. Complainant A tries to access complainant B's file<br>2. Attempt download | Error: Access denied | High | |
| FILE-304 | Log file access | 1. User downloads file<br>2. Check access log | Access logged with user, timestamp | High | |
| FILE-305 | Maintain chain of custody | 1. View file metadata<br>2. Check custody chain | All access events recorded in chain | High | |

### 16.5 Drag and Drop (Web Only)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| FILE-401 | Drag file over drop zone | 1. Drag file over upload area<br>2. Observe | Drop zone highlighted | Medium | |
| FILE-402 | Drop single file | 1. Drag and drop file<br>2. Release | File added to list, upload starts | Medium | |
| FILE-403 | Drop multiple files | 1. Drag and drop 3 files<br>2. Release | All 3 files added and uploaded | Medium | |
| FILE-404 | Drag leave drop zone | 1. Drag file over<br>2. Drag away without dropping | Drop zone unhighlighted, no file added | Low | |
| FILE-405 | Drag and drop when disabled | 1. Disable upload<br>2. Try drag and drop | No response, drag ignored | Low | |

---

## 17. Notifications & SLA Tracking

### 17.1 Acknowledgment SLA (7 days)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SLA-001 | Alert at day 5 for unacknowledged complaint | 1. Complaint filed<br>2. Wait 5 days<br>3. Check alerts | Alert shown to admin: Acknowledgment due in 2 days | High | |
| SLA-002 | Escalation at day 7 | 1. Complaint unacknowledged for 7 days<br>2. Check alerts | Escalation: Acknowledgment overdue, notification to CEO/CHRO | High | |
| SLA-003 | Acknowledge within 7 days | 1. File complaint<br>2. Acknowledge on day 6<br>3. Check status | SLA met, green indicator | High | |
| SLA-004 | Acknowledge after 7 days | 1. File complaint<br>2. Acknowledge on day 8<br>3. Check status | SLA breached, red indicator, reason required | High | |

### 17.2 Inquiry Completion SLA (90 days)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SLA-101 | Alert at day 75 for pending inquiry | 1. Inquiry started<br>2. Wait 75 days<br>3. Check alerts | Alert: Inquiry due in 15 days | High | |
| SLA-102 | Escalation at day 85 | 1. Inquiry not completed by day 85<br>2. Check alerts | Escalation: Urgent completion required | High | |
| SLA-103 | Complete inquiry within 90 days | 1. Start inquiry<br>2. Complete on day 88<br>3. Check status | SLA met, green indicator | High | |
| SLA-104 | Complete inquiry after 90 days | 1. Complete on day 95<br>2. Check status | SLA breached, red indicator, reason required | High | |
| SLA-105 | Request inquiry extension | 1. On day 80, click "Request Extension"<br>2. Enter reason<br>3. Submit | Extension request sent for approval | High | |
| SLA-106 | Grant inquiry extension | 1. Approve extension request<br>2. Add 30 days<br>3. Confirm | Inquiry deadline extended to 120 days | High | |

### 17.3 Action Implementation SLA (60 days)

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SLA-201 | Alert at day 45 for pending action | 1. Action recommended<br>2. Wait 45 days<br>3. Check alerts | Alert: Action implementation due in 15 days | High | |
| SLA-202 | Escalation at day 55 | 1. Action not implemented by day 55<br>2. Check alerts | Escalation: Implementation urgent | High | |
| SLA-203 | Implement action within 60 days | 1. Recommend action<br>2. Implement on day 58<br>3. Check status | SLA met, green indicator | High | |
| SLA-204 | Implement action after 60 days | 1. Implement on day 65<br>2. Check status | SLA breached, red indicator, reason required | High | |

### 17.4 Notifications

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| NOTIF-001 | New complaint notification (Admin) | 1. User files complaint<br>2. Admin checks notifications | Notification: "New complaint received" with bell icon | High | |
| NOTIF-002 | Complaint acknowledged notification (User) | 1. Admin acknowledges<br>2. User checks notifications | Notification: "Your complaint has been acknowledged" | High | |
| NOTIF-003 | Status update notification (User) | 1. Status changes to "Under Investigation"<br>2. User checks notifications | Notification: "Status updated to Under Investigation" | High | |
| NOTIF-004 | Case closed notification (User) | 1. Case closed<br>2. User checks notifications | Notification: "Your case has been closed" | High | |
| NOTIF-005 | Bell icon badge count | 1. Receive 3 notifications<br>2. Check bell icon | Badge shows "3" | Medium | |
| NOTIF-006 | Mark notification as read | 1. Click on notification<br>2. Check status | Notification marked read, badge count decreases | Medium | |
| NOTIF-007 | Clear all notifications | 1. Click "Clear All"<br>2. Confirm | All notifications cleared | Low | |
| NOTIF-008 | Email notification (if enabled) | 1. Status changes<br>2. Check email | Email received with status update | High | |
| NOTIF-009 | SMS notification (if enabled) | 1. Status changes<br>2. Check phone | SMS received with status update | High | |

---

## 18. Cross-Platform Compatibility

### 18.1 iOS Compatibility

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| IOS-001 | Launch app on iOS | 1. Open app on iPhone<br>2. View home screen | App loads without errors | High | |
| IOS-002 | Test safe area insets | 1. View screens with notch<br>2. Check layout | Content within safe area, no content behind notch | High | |
| IOS-003 | Test file picker on iOS | 1. Click upload<br>2. Select file from Files app | File selected and uploaded | High | |
| IOS-004 | Test date picker (iOS native) | 1. Open date picker<br>2. Select date | iOS native date picker works | Medium | |
| IOS-005 | Test scrolling performance | 1. Scroll through long lists<br>2. Check smoothness | Smooth 60fps scrolling | Medium | |
| IOS-006 | Test back navigation | 1. Navigate through screens<br>2. Use back button | Navigation works correctly | High | |

### 18.2 Android Compatibility

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| AND-001 | Launch app on Android | 1. Open app on Android device<br>2. View home screen | App loads without errors | High | |
| AND-002 | Test system back button | 1. Navigate through screens<br>2. Press Android back button | Navigation works correctly | High | |
| AND-003 | Test file picker on Android | 1. Click upload<br>2. Select file | File selected and uploaded | High | |
| AND-004 | Test date picker (Android native) | 1. Open date picker<br>2. Select date | Android native date picker works | Medium | |
| AND-005 | Test on different screen sizes | 1. Test on phone<br>2. Test on tablet | Layout adapts correctly | High | |
| AND-006 | Test keyboard behavior | 1. Focus on input field<br>2. Type | Keyboard opens, content shifts up | Medium | |

### 18.3 Web Compatibility

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| WEB-001 | Launch app on Chrome | 1. Open app in Chrome browser<br>2. View home screen | App loads and renders correctly | High | |
| WEB-002 | Launch app on Safari | 1. Open app in Safari<br>2. View home screen | App works on Safari | High | |
| WEB-003 | Launch app on Firefox | 1. Open app in Firefox<br>2. View home screen | App works on Firefox | Medium | |
| WEB-004 | Test responsive design (desktop) | 1. Open on 1920x1080 screen<br>2. Check layout | Layout optimized for large screen | High | |
| WEB-005 | Test responsive design (tablet) | 1. Resize to 768px width<br>2. Check layout | Layout adapts to tablet view | High | |
| WEB-006 | Test responsive design (mobile) | 1. Resize to 375px width<br>2. Check layout | Layout adapts to mobile view | High | |
| WEB-007 | Test drag and drop (web only) | 1. Drag file to upload area<br>2. Drop | File uploaded (feature only on web) | Medium | |
| WEB-008 | Test browser back button | 1. Navigate through app<br>2. Use browser back | Navigation works correctly | High | |

### 18.4 Platform-Specific Features

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| PLAT-001 | Client-side encryption (web only) | 1. Upload file on web<br>2. Check encryption | File encrypted client-side | High | |
| PLAT-002 | No client-side encryption (mobile) | 1. Upload file on mobile<br>2. Check process | File uploaded without client-side encryption (server-side encryption instead) | High | |
| PLAT-003 | Push notifications (mobile only) | 1. Receive notification<br>2. Tap notification | App opens to relevant screen | Medium | |
| PLAT-004 | Deep linking | 1. Click link: ethicsshield://case/123<br>2. Open app | App opens to case 123 | Medium | |

---

## 19. Performance & Load Testing

### 19.1 Performance Testing

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| PERF-001 | App launch time | 1. Launch app<br>2. Measure time to interactive | App ready in < 3 seconds | High | |
| PERF-002 | Dashboard load time | 1. Login<br>2. Measure dashboard load | Dashboard loads in < 2 seconds | High | |
| PERF-003 | Complaint submission time | 1. Submit complaint<br>2. Measure time | Submission completes in < 5 seconds | High | |
| PERF-004 | File upload speed (10MB) | 1. Upload 10MB file<br>2. Measure time | Upload completes in < 10 seconds (on good network) | Medium | |
| PERF-005 | PDF generation time | 1. Generate investigation report PDF<br>2. Measure time | PDF generates in < 5 seconds | Medium | |
| PERF-006 | Search performance (1000 cases) | 1. Search in large dataset<br>2. Measure time | Results in < 1 second | Medium | |
| PERF-007 | Memory usage during file upload | 1. Upload 10 files<br>2. Monitor memory | Memory stays below 200MB | Medium | |
| PERF-008 | App bundle size | 1. Check app package size | < 50MB for mobile bundle | Low | |

### 19.2 Load Testing

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| LOAD-001 | 100 concurrent users | 1. Simulate 100 users<br>2. All perform actions<br>3. Measure response time | Average response time < 2 seconds | High | |
| LOAD-002 | 500 concurrent users | 1. Simulate 500 users<br>2. Measure response time | Average response time < 3 seconds | High | |
| LOAD-003 | 1000 concurrent users | 1. Simulate 1000 users<br>2. Measure response time | Average response time < 5 seconds, no errors | Medium | |
| LOAD-004 | Bulk file upload (50 files simultaneously) | 1. 50 users upload files<br>2. Monitor server | All uploads complete without timeout | Medium | |
| LOAD-005 | Bulk complaint submission | 1. 100 complaints submitted in 1 minute<br>2. Check processing | All complaints processed successfully | Medium | |
| LOAD-006 | Database query performance (10,000 records) | 1. Query large dataset<br>2. Measure time | Query executes in < 500ms | High | |

### 19.3 Stress Testing

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| STRESS-001 | Gradually increase load to 2000 users | 1. Ramp up from 0 to 2000 users over 10 minutes<br>2. Monitor | System degrades gracefully, no crashes | High | |
| STRESS-002 | Sustained high load (1 hour) | 1. Maintain 500 concurrent users for 1 hour<br>2. Monitor | System stable throughout | Medium | |
| STRESS-003 | Recovery after spike | 1. Spike to 1500 users<br>2. Drop to 100 users<br>3. Measure recovery | System recovers to normal performance in < 1 minute | Medium | |

---

## 20. Security Testing

### 20.1 Authentication Security

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SEC-001 | SQL injection in login | 1. Enter SQL injection payload in email field<br>2. Attempt login | Input sanitized, login fails safely | High | |
| SEC-002 | XSS in text inputs | 1. Enter `<script>alert('XSS')</script>` in description<br>2. Submit | Script tags escaped, no execution | High | |
| SEC-003 | Brute force protection | 1. Attempt 10 failed logins<br>2. Try 11th attempt | Account locked for 15 minutes | High | |
| SEC-004 | Password complexity validation | 1. Try weak password "123456"<br>2. Attempt to set | Error: Password doesn't meet requirements | High | |
| SEC-005 | Session hijacking prevention | 1. Copy session token<br>2. Try to use in different browser | Session invalid, authentication required | High | |
| SEC-006 | CSRF protection | 1. Submit form without CSRF token<br>2. Attempt submission | Request rejected | High | |

### 20.2 Data Security

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SEC-101 | Encrypt sensitive data at rest | 1. Check database<br>2. View sensitive fields | Personal details encrypted | High | |
| SEC-102 | Encrypt data in transit (HTTPS) | 1. Check network requests<br>2. Verify protocol | All requests use HTTPS/TLS | High | |
| SEC-103 | Verify file encryption | 1. Upload evidence<br>2. Check stored file | File encrypted with AES-256-GCM | High | |
| SEC-104 | Encryption key security | 1. Check key storage<br>2. Verify access controls | Keys stored securely, not in code | High | |
| SEC-105 | Prevent unauthorized data access | 1. User A tries to access User B's complaint API<br>2. Make direct API call | Access denied, 403 error | High | |

### 20.3 Authorization & Access Control

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SEC-201 | Role-based access control | 1. Login as ICC Member<br>2. Try to access CEO dashboard URL | Access denied | High | |
| SEC-202 | Horizontal privilege escalation | 1. User A tries to modify User B's complaint<br>2. Make API call | Request rejected, error logged | High | |
| SEC-203 | Vertical privilege escalation | 1. Regular user tries to access admin endpoint<br>2. Make API call | Access denied | High | |
| SEC-204 | Anonymous complaint privacy | 1. Admin views anonymous complaint<br>2. Check visible data | No personal identifiable information shown | High | |
| SEC-205 | Complainant access to own data only | 1. Complainant tries to view other complaints<br>2. Check response | Access denied | High | |

### 20.4 Audit & Logging

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| SEC-301 | Log all authentication attempts | 1. Attempt login (success/fail)<br>2. Check logs | All attempts logged with IP, timestamp | High | |
| SEC-302 | Log sensitive data access | 1. View complainant personal details<br>2. Check logs | Access logged with flag | High | |
| SEC-303 | Log data modifications | 1. Update case status<br>2. Check logs | Before/after values logged | High | |
| SEC-304 | Prevent log tampering | 1. Try to modify audit log entry<br>2. Attempt update | Log immutable, modification prevented | High | |

### 20.5 Penetration Testing

| Test ID | Test Case | Steps | Expected Result | Priority | Status |
|---------|-----------|-------|----------------|----------|--------|
| PEN-001 | OWASP Top 10 vulnerability scan | 1. Run automated scanner<br>2. Review findings | No critical vulnerabilities found | High | |
| PEN-002 | API endpoint enumeration | 1. Attempt to discover hidden endpoints<br>2. Test access | Only documented endpoints accessible | Medium | |
| PEN-003 | File upload malicious payload | 1. Upload file with malicious content<br>2. Try to execute | File scanned, malicious content blocked | High | |
| PEN-004 | Directory traversal attack | 1. Try to access files outside allowed directory<br>2. Test path | Access denied, request sanitized | High | |

---

## Test Summary

### Priority Distribution
- **High Priority**: 300+ test cases
- **Medium Priority**: 150+ test cases
- **Low Priority**: 50+ test cases

### Testing Approach
1. **Manual Testing**: All UI/UX flows, cross-platform compatibility
2. **Automated Testing**: API endpoints, authentication, data validation
3. **Integration Testing**: End-to-end workflows (complaint filing to closure)
4. **Security Testing**: Penetration testing, vulnerability scanning
5. **Performance Testing**: Load testing, stress testing, optimization

### Test Environments
- **Development**: Continuous testing during development
- **Staging**: Full test suite before production release
- **Production**: Smoke tests, monitoring, user acceptance testing

### Tools Required
- **Test Automation**: Jest, React Native Testing Library
- **API Testing**: Postman, tRPC testing utilities
- **Load Testing**: Apache JMeter, k6
- **Security Testing**: OWASP ZAP, Burp Suite
- **Cross-Browser Testing**: BrowserStack, Sauce Labs
- **Mobile Testing**: Expo Go on iOS/Android devices
- **Monitoring**: Sentry, LogRocket

---

## Appendix

### Test Data Requirements
- 50+ sample complaints across all categories
- 20+ users with different roles
- 5+ ICC committees with various compositions
- 100+ audit log entries
- 10+ investigation reports at different stages

### Known Limitations
- Client-side encryption only available on web platform
- Some React Native APIs have limited web support
- Drag-and-drop only available on web browsers

### Sign-off
- [ ] QA Lead Approval
- [ ] Product Manager Approval
- [ ] Technical Lead Approval
- [ ] Compliance Officer Approval

---

**Document End**
