# EthicsShield - User Guide Addendum

## Version 1.1 — February 2026

**Document Type**: Addendum to User Guide v1.0 (January 2025)
**Scope**: Emergency Escalation (Critical Safety) Module
**Effective Date**: February 2026

---

## Summary of Changes

This addendum documents all additions and modifications made to the EthicsShield User Guide as part of the v1.1 release. The primary change is the introduction of the **Emergency Escalation (Critical Safety)** module, which provides a parallel rapid-response lane for critical workplace safety incidents.

---

## 1. New Section Added: Section 7 — Emergency Escalation (Critical Safety)

A completely new section was added to the User Guide covering:

### 1.1 Overview
- Description of the Emergency Escalation feature as a parallel rapid-response lane for critical safety incidents
- Alignment with **OSHA (Occupational Safety and Health Administration)** expectations
- Support for **Section 16 of the POSH Act** employer obligations

### 1.2 Automatic Trigger Logic
- Escalation is automatically triggered when a complaint meets both criteria:
  - **Category**: Workplace Safety (or EHS-related sub-categories)
  - **Severity**: Severe / Critical
- System actions upon trigger:
  1. Creates an emergency escalation record linked to the complaint
  2. Notifies predefined emergency response roles (EHS Head, Plant Head, Security Head)
  3. Starts a 24–48 hour rapid-response SLA clock
  4. Locks all attached evidence from edits
  5. Flags the case on all admin and executive dashboards

### 1.3 Manual Trigger
- Administrators can manually escalate any case via the case details screen

### 1.4 Roles Notified

| Role | Notification Method | Purpose |
|------|---------------------|---------|
| EHS Head | Email + SMS + Push | Primary safety response coordinator |
| Plant Head | Email + SMS + Push | Facility-level incident management |
| Security Head | Email + SMS + Push | Physical security and access control |
| Local Emergency Services | Optional flag | For life-threatening situations |

### 1.5 SLA Timeline

| Milestone | Target Time | Description |
|-----------|-------------|-------------|
| Acknowledgment | 4 hours | First responder acknowledges the escalation |
| Initial Response | 24 hours | On-ground assessment and immediate measures taken |
| Resolution | 48 hours | Incident contained, root cause identified, corrective actions initiated |

### 1.6 Evidence Protection
- All evidence files locked (read-only) upon escalation trigger
- Chain of custody preserved for potential legal proceedings
- Only super-admins can unlock evidence (with mandatory audit entry)

### 1.7 Role-Specific Guidance
- For Complainants: Priority acknowledgment, automatic evidence protection, no additional action required
- For Administrators: Cross-reference to Emergency Escalation Management in Section 4
- For Executives: Top-priority alerts on all dashboards; breached SLAs escalate to senior leadership

---

## 2. New Subsection Added to Section 4 (Administrators): Emergency Escalation Management

Added under Section 4 (For Administrators), before "Managing Interim Relief":

### 2.1 Accessing Emergency Escalations
- Admin Dashboard siren icon shortcut
- Direct navigation to emergency escalations screen

### 2.2 Escalation Dashboard
- Per-escalation details: ID, complaint reference, severity, status, SLA timer, breach indicator, assigned roles, timestamp
- Summary cards: Active Escalations, Breached SLAs, Resolved Today, Total This Month

### 2.3 Managing an Escalation
- **Acknowledging**: Review linked complaint, click Acknowledge, status transitions
- **Updating Status**: Allowed transitions documented:
  - `triggered` → `acknowledged`
  - `acknowledged` → `in_progress`
  - `in_progress` → `resolved`
  - `resolved` → `closed`
- **Notification Tracking**: Per-role notification status with delivery details

### 2.4 Evidence Lock Details
- Locked evidence marked with lock icon
- Super-admin override with mandatory audit log entry

### 2.5 SLA Enforcement

| Phase | Target | Indicator |
|-------|--------|-----------|
| Acknowledgment | Within 4 hours | Green if on time |
| Initial Response | Within 24 hours | Yellow if approaching |
| Resolution | Within 48 hours | Red if breached |

- Breach consequences: breach indicator, senior management notification, audit log entry, mandatory delay documentation

### 2.6 Escalation Timeline
- Complete audit trail: trigger event, status changes, notifications, responder notes, evidence lock events, SLA breach events, resolution and closure

### 2.7 API Endpoints
- `emergency.escalation.create`
- `emergency.escalation.listEscalations`
- `emergency.escalation.getEscalationDetails`
- `emergency.escalation.updateEscalationStatus`

---

## 3. Modifications to Existing Sections

### 3.1 Key Features (Section 1)
**Added:**
- "Emergency Escalation — Automatic rapid-response lane for critical safety incidents with 24–48 hour SLA"

### 3.2 For Complainants — Filing Process (Section 3)
**Added** between Step 6 (Review & Submit) and Step 7 (Success):
- "Automatic Emergency Escalation (Safety + Critical Severity)" subsection explaining that filing a Workplace Safety complaint with Severe severity automatically triggers emergency escalation with no additional action required from the complainant

### 3.3 Executive Dashboard Alerts (Section 6)
**Added to Alerts Section:**
- "Emergency Escalations — Active critical safety escalations requiring immediate attention"
- "Breached emergency SLAs (>48 hours unresolved)"

### 3.4 Section Renumbering
Due to the insertion of Section 7 (Emergency Escalation), subsequent sections were renumbered:

| Old Number | New Number | Section Title |
|------------|------------|---------------|
| 7 | 8 | Learning & Certification |
| 8 | 9 | Troubleshooting |
| 9 | 10 | Frequently Asked Questions |
| 10 | 11 | Support & Contact |

---

## 4. Glossary Additions (Appendix A)

The following terms were added:

| Term | Definition |
|------|-----------|
| **Emergency Escalation** | Automatic rapid-response protocol triggered for critical safety incidents with a 24–48 hour SLA |
| **Evidence Lock** | Mechanism that prevents modification of evidence files once an emergency escalation is triggered, preserving chain of custody |
| **OSHA** | Occupational Safety and Health Administration — US federal agency setting workplace safety standards; EthicsShield's emergency escalation aligns with OSHA expectations |

---

## 5. Status Definitions Update (Appendix C)

**Added new status:**

| Status | Meaning | What Happens Next |
|--------|---------|-------------------|
| Escalated | Critical safety incident auto-escalated | Emergency response team notified, 24–48 hr SLA activated |

---

## 6. Version History Update (Appendix E)

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | January 2025 | Initial release |
| 1.1 | February 2026 | Added Emergency Escalation (Critical Safety) module documentation, updated glossary, status definitions, and executive dashboard alerts |

---

## Compliance References

The Emergency Escalation module aligns with:

- **POSH Act, Section 16** — Employer obligations for workplace safety
- **OSHA Standards** — Immediate risk escalation expectations for critical workplace incidents
- **ISO 45001** — Occupational health and safety management systems (incident response)

---

**End of Addendum**

For the complete updated User Guide (v1.1), refer to: `USER_GUIDE.md`
