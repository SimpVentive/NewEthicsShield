# EthicsShield - User Guide Addendum

## Version 1.2 — February 2026

**Document Type**: Addendum to User Guide v1.1 (February 2026)
**Scope**: Retaliation Protection Module
**Effective Date**: February 2026

---

## Summary of Changes

This addendum documents the introduction of the **Retaliation Protection** module to the EthicsShield platform. This feature provides automated risk assessment and structured protection measures for complainants, ensuring they are shielded from any form of retaliation during and after the investigation process.

---

## 1. New Section Added: Section 8 — Retaliation Protection

### 1.1 Overview

The Retaliation Protection module is a rules-based risk assessment engine that automatically evaluates the likelihood of retaliation against a complainant. It runs **before any human opens the case**, providing the investigating officer with a pre-computed risk level and a set of recommended protection measures.

This feature supports compliance with:
- **POSH Act, Section 19(i)** — Protection against victimization
- **Whistleblower Protection Act** — Protection for safety-related disclosures
- **OSHA Anti-Retaliation Standards** — Protection from employer retaliation for reporting safety concerns

### 1.2 Risk Assessment Algorithm

The system uses a rules-based scoring engine (not free-text AI) to evaluate retaliation risk. The following factors are assessed:

| Factor | Score Contribution | Description |
|--------|-------------------|-------------|
| POSH Category | +20 | Inherently sensitive case type |
| Safety Category | +15 | Whistleblower risk for safety reports |
| Seniority Gap | +5 per level (max 30) | Respondent seniority above complainant |
| Same Work Location | +15 | Physical proximity increases risk |
| Same Department | +10 | Organizational proximity increases risk |
| Direct Reporting Manager | +20 | Respondent is complainant's direct manager |
| High/Critical Severity | +10 | Higher severity correlates with higher risk |

**Risk Level Thresholds:**

| Score Range | Risk Level |
|-------------|-----------|
| 0–29 | Low |
| 30–49 | Medium |
| 50–69 | High |
| 70–100 | Critical |

### 1.3 Seniority Hierarchy

The system maps designations to a 23-level seniority hierarchy for gap calculation:

`Intern (1) → Trainee (2) → Associate (3) → Analyst (4) → Executive (5) → Senior Executive (6) → Lead (7) → Assistant Manager (8) → Manager (9) → Senior Manager (10) → AGM (11) → DGM (12) → GM (13) → AVP (14) → VP (15) → SVP (16) → EVP (17) → Director (18) → Senior Director (19) → CXO (20) → CEO (21) → MD (22) → Chairman (23)`

If a designation is not recognized, the system defaults to level 5 (Executive).

### 1.4 Suggested Protection Measures by Risk Level

#### Low Risk
| Measure | Description |
|---------|-------------|
| Awareness Flag | Flag case for periodic check-ins with complainant |
| Anonymous Monitoring | Set up anonymous reporting channel for retaliation concerns |

#### Medium Risk
| Measure | Description |
|---------|-------------|
| Reporting-line Change | Temporarily redirect complainant's reporting line away from respondent |
| Schedule Flexibility | Offer flexible work hours/shifts to minimize overlap |
| Confidential Check-ins | Weekly confidential check-ins with complainant by ICC member |
| Performance Review Freeze | Freeze complainant's performance reviews by respondent during investigation |

#### High Risk
| Measure | Description |
|---------|-------------|
| Physical Separation | Relocate complainant or respondent to different floor/building |
| Temporary Reassignment | Temporarily reassign respondent to different team/project |
| Communication Restriction | Restrict direct communication between parties; route through ICC |
| Witness Protection | Extend protection measures to identified witnesses |
| Reporting-line Change | Immediately redirect complainant's reporting line |

#### Critical Risk
| Measure | Description |
|---------|-------------|
| Immediate Separation | Immediately separate complainant and respondent with no contact |
| Senior Oversight | Assign senior leadership to monitor the situation directly |
| Administrative Leave (Respondent) | Place respondent on administrative leave pending investigation |
| Legal Counsel Access | Provide complainant access to legal counsel at company expense |
| External Ombudsman | Engage external ombudsman for independent oversight |
| Physical Separation | Full physical separation across all work premises |

---

## 2. Workflow for Officers

### 2.1 Accessing Retaliation Protection

**From Case Detail:**
1. Open any case from the Cases list
2. In the Overview tab, tap **"Retaliation Protection"** button
3. The system pre-fills case details (category, designations, departments, locations)
4. Confirm whether the respondent is the complainant's direct manager
5. Tap **"Run Risk Assessment"**

**From Admin Navigation:**
1. Navigate to **Retaliation Protection** from the admin menu
2. Use the **Assessment** tab to run a new assessment manually
3. Use the **All Assessments** tab to view all historical assessments

### 2.2 Reviewing the Assessment

After the risk assessment runs, the officer sees:
- **Risk Gauge** — Visual indicator showing risk level (Low/Medium/High/Critical) with score out of 100
- **Risk Factors** — Itemized list of all contributing factors
- **Context Chips** — Quick indicators for Same Location, Same Department, Direct Manager
- **Suggested Measures** — Checklist of protection measures appropriate to the risk level

### 2.3 Selecting Protection Measures

1. Review the suggested protection measures
2. Select one or more measures by tapping them (checkboxes toggle)
3. Tap **"Confirm X Measure(s)"** to lock in the selection
4. The assessment status transitions from `Pending` → `Active`

### 2.4 Triggering HR Notification

Once measures are selected:
1. A **"Trigger Mail to HR"** button appears at the bottom
2. Tap it to open the HR notification modal
3. Enter the HR email address (defaults to hr@company.com)
4. Optionally add additional notes/context
5. Review the selected measures listed in the modal
6. Tap **"Send to HR"**
7. The system logs the notification and updates the assessment status to `Implemented`

### 2.5 Assessment Lifecycle

| Status | Description |
|--------|-------------|
| Pending | Risk assessed, awaiting officer review |
| Active | Protection measures selected by officer |
| Implemented | HR notified, measures being implemented |
| Monitoring | Measures in place, ongoing monitoring |
| Escalated | Situation worsened, escalated to higher authority |
| Closed | Case resolved, protection measures lifted |

---

## 3. Data Model Changes

### 3.1 New Tables

**`retaliation_assessments`**
- Stores risk assessment results per case
- Fields: id, case_id, risk_level, risk_score, risk_factors (JSON), category, respondent/complainant designations, same_location, same_department, respondent_is_direct_manager, status, assessed_by, timestamps

**`retaliation_measures`**
- Stores suggested and selected protection measures per assessment
- Fields: id, assessment_id, case_id, measure_type, measure_label, measure_description, selected, selected_by, selected_at, implemented, hr_notified, hr_notified_at, hr_notification_email, timestamps

**`retaliation_timeline`**
- Complete audit trail of all actions taken
- Fields: id, assessment_id, case_id, event_type, description, performed_by, performed_by_name, metadata (JSON), created_at

### 3.2 Event Types Logged

| Event Type | Trigger |
|------------|---------|
| `risk_assessed` | Risk assessment algorithm runs |
| `measures_selected` | Officer selects protection measures |
| `hr_notified` | HR notification email triggered |
| `status_*` | Any status change on the assessment |

---

## 4. API Endpoints

| Endpoint | Type | Description |
|----------|------|-------------|
| `posh.retaliation.assessRisk` | Mutation | Run retaliation risk assessment for a case |
| `posh.retaliation.getAssessment` | Query | Get assessment, measures, and timeline for a case |
| `posh.retaliation.selectMeasures` | Mutation | Select protection measures for implementation |
| `posh.retaliation.triggerHRNotification` | Mutation | Trigger formal HR notification email |
| `posh.retaliation.updateStatus` | Mutation | Update assessment lifecycle status |
| `posh.retaliation.listAssessments` | Query | List all assessments with filters and summary |

---

## 5. Modifications to Existing Sections

### 5.1 Case Detail Screen (Section 4 — Administrators)
**Added:**
- "Retaliation Protection" button in the Overview tab of every case
- Button navigates to the Retaliation Protection screen with pre-filled case context

### 5.2 Key Features (Section 1)
**Added:**
- "Retaliation Protection — Automated risk assessment and structured protection measures for complainants with HR notification workflow"

### 5.3 Admin Navigation
**Added:**
- "Retaliation Protection" screen accessible from admin stack navigation

---

## 6. Glossary Additions (Appendix A)

| Term | Definition |
|------|-----------|
| **Retaliation Risk Assessment** | Rules-based scoring engine that evaluates the likelihood of retaliation against a complainant based on case category, seniority gap, location proximity, and reporting relationship |
| **Protection Measure** | A specific organizational action (e.g., reporting-line change, physical separation) recommended to protect a complainant from retaliation |
| **Seniority Gap** | The difference in organizational hierarchy between the respondent and complainant, measured on a 23-level scale |
| **HR Notification** | Formal email triggered to HR department containing selected protection measures for implementation |

---

## 7. Version History Update (Appendix E)

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | January 2025 | Initial release |
| 1.1 | February 2026 | Added Emergency Escalation (Critical Safety) module |
| 1.2 | February 2026 | Added Retaliation Protection module with automated risk assessment, protection measures, and HR notification workflow |

---

## Compliance References

The Retaliation Protection module aligns with:

- **POSH Act, Section 19(i)** — Protection of complainant against victimization
- **POSH Act, Section 16** — Employer duty to provide a safe working environment
- **Whistleblower Protection Act, 2014** — Protection for safety and fraud disclosures
- **OSHA Section 11(c)** — Anti-retaliation provisions for safety reporters
- **Vishaka Guidelines** — Protection of complainants during and after proceedings

---

**End of Addendum**

For the complete updated User Guide, refer to: `USER_GUIDE.md`
For the previous addendum (v1.1), refer to: `USER_GUIDE_ADDENDUM_v1.1.md`
