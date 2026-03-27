# POSH Investigation Report System

## Overview
This system captures all required information to generate a comprehensive POSH (Prevention of Sexual Harassment) Investigation Report that complies with the Sexual Harassment of Women at Workplace Act, 2013.

## Database Schema Additions

### Inquiries Table - New Fields
The following fields have been added to the `inquiries` table to support investigation report generation:

#### Investigation Period & Classification
- `investigation_period_from` - Start date of investigation
- `investigation_period_to` - End date of investigation
- `complaint_classification` - Classification of the complaint (e.g., "Physical Assault/Sexual Harassment")
- `complaint_summary` - Detailed summary of the complaint

#### Investigation Plan
- `key_issues_investigated` - JSON array of key issues that were investigated
- `factual_evidence_collected` - Description of factual evidence collected

#### Evidence Collection
- `evidence_items` - JSON array of evidence items with:
  - `type` - Type of evidence
  - `description` - Description of evidence
  - `file_id` - Reference to uploaded file (optional)
  - `collected_by` - Name of person who collected evidence
  - `collected_date` - Date evidence was collected
- `witnesses_testimony` - Text describing witness testimonies
- `documents_reviewed` - Text describing documents reviewed
- `evidence_collected_by` - Name of person who collected evidence
- `evidence_uploaded_by` - Name of person who uploaded evidence
- `evidence_upload_date` - Date evidence was uploaded

#### Findings & Analysis
- `factual_findings_undisputed` - Facts that are undisputed
- `factual_findings_disputed` - Facts that are disputed
- `conclusion_of_investigation` - Overall conclusion of the investigation

#### Recommendations
- `remedial_measures` - Recommended remedial measures for the complainant
- `future_compliance` - Recommendations for future compliance
- `monitoring_plan` - Plan for monitoring compliance

#### Committee Notes & Closure
- `committee_member_notes` - JSON array of notes from committee members with:
  - `member_id` - ID of committee member
  - `member_name` - Name of committee member
  - `notes` - Their notes/observations
  - `date` - Date of note
- `case_closure_date` - Date when case was closed
- `date_communication_to_complainant` - Date complainant was notified
- `date_communication_to_accused` - Date accused was notified
- `additional_notes` - Any additional notes for case closure

## API Endpoints

### 1. Update Investigation Report
**Route:** `trpc.posh.updateInvestigationReport.mutate()`

Updates the investigation report details for a complaint.

**Input:**
```typescript
{
  complaint_id: string;
  investigation_period_from?: string;
  investigation_period_to?: string;
  complaint_classification?: string;
  complaint_summary?: string;
  evidence_items?: Array<{
    type: string;
    description: string;
    file_id?: string;
    collected_by: string;
    collected_date: string;
  }>;
  key_issues_investigated?: string[];
  factual_evidence_collected?: string;
  witnesses_testimony?: string;
  documents_reviewed?: string;
  evidence_collected_by?: string;
  evidence_uploaded_by?: string;
  evidence_upload_date?: string;
  factual_findings_undisputed?: string;
  factual_findings_disputed?: string;
  conclusion_of_investigation?: string;
  remedial_measures?: string;
  future_compliance?: string;
  monitoring_plan?: string;
  committee_member_notes?: Array<{
    member_id: string;
    member_name: string;
    notes: string;
    date: string;
  }>;
  case_closure_date?: string;
  date_communication_to_complainant?: string;
  date_communication_to_accused?: string;
  additional_notes?: string;
  updated_by: string;
}
```

**Response:**
```typescript
{
  success: boolean;
  message: string;
}
```

### 2. Generate Investigation Report
**Route:** `trpc.posh.generateInvestigationReport.query()`

Generates a comprehensive investigation report for a complaint.

**Input:**
```typescript
{
  complaint_id: string;
}
```

**Response:**
```typescript
{
  caseInformation: {
    caseId: string;
    caseTitle: string;
    investigationPeriod: {
      from: Date;
      to: Date;
    };
    filingDate: Date;
    incidentDate: Date;
    incidentTime?: string;
    incidentLocation: string;
  };
  
  initialAssessment: {
    complaintClassification: string;
    complaintSummary: string;
    severity?: string;
    impact?: string;
  };
  
  investigationPlan: {
    keyIssuesInvestigated: string[];
    factualEvidenceCollected: string;
    witnessesInterviewed: WitnessDetail[];
  };
  
  investigation: {
    evidenceCollection: {
      evidenceItems: EvidenceItem[];
      documentsReviewed: string;
      witnessesTestimony: string;
      evidenceCollectedBy: string;
      evidenceUploadedBy: string;
      evidenceUploadDate?: Date;
    };
    statements: {
      aggrievedStatementRecorded: boolean;
      respondentStatementRecorded: boolean;
    };
  };
  
  findingsOfInvestigation: {
    evidenceAnalysis: {
      factualFindingsUndisputed: string;
      factualFindingsDisputed: string;
    };
    conclusion: string;
    findings?: 'substantiated' | 'not_substantiated' | 'partially_substantiated';
  };
  
  recommendations: {
    remedialMeasures: string;
    futureCompliance: string;
    monitoringPlan: string;
    recommendedAction: string;
  };
  
  committeeMemberNotes: CommitteeMemberNote[];
  
  caseClosure: {
    caseClosureDate?: Date;
    dateCommunicationToComplainant?: Date;
    dateCommunicationToAccused?: Date;
    additionalNotes: string;
  };
  
  parties: {
    complainant: {
      name: string;
      employeeId?: string;
      department?: string;
      designation?: string;
      trackingId?: string;
    };
    respondent: {
      name: string;
      designation?: string;
      department?: string;
      relation?: string;
    };
  };
  
  timeline: Array<{
    eventType: string;
    eventDate: Date;
    description?: string;
    daysElapsedSinceFiling?: number;
    isStatutoryDeadline: boolean;
  }>;
  
  actionsTaken: Array<{
    actionCategory: string;
    actionType: string;
    recommendedDate: Date;
    implementationDate?: Date;
    isImplemented: boolean;
  }>;
  
  interimRelief?: {
    reliefType: string;
    reliefDetails: string;
    grantedDate?: Date;
    implementedDate?: Date;
    status: string;
  };
  
  metadata: {
    reportGeneratedDate: string;
    reportGeneratedBy?: string;
    daysSinceFiling: number;
    isWithinSLA: boolean;
  };
}
```

## Report Template Sections

Based on the attached template, the report includes the following sections:

### A. Case Information
- Case ID (POSH/LOCATION/YYYY/NUMBER format)
- Case Title
- Investigation Period
- Filing Date, Incident Date, Time, and Location

### B. Initial Assessment
- Complaint Classification (e.g., "Physical Assault/Sexual Harassment", "Sexual Harassment by Supervisor", etc.)
- Complaint Summary
- Severity Level
- Impact on Aggrieved

### C. Investigation Plan
- Key Issues to be Investigated
- Factual Evidence to be Collected
- Witnesses to be Examined

### D. Investigation
**Evidence Collection:**
- What are the various pieces of evidence collected during the process investigation?
- List of documents reviewed
- Witness testimonies
- Evidence Collected By
- Brief Description/Upload
- If Documents Uploaded
- Evidence Collected by (Name)
- Evidence Uploaded by (Name)

### E. Findings of Investigation
**Summary of the Evidence and Evidence Analysis:**
- Factual Findings - Undisputed Facts
- Factual Findings - Disputed Facts/Unsubstantiated Issues

**Conclusion of the Investigation**

### F. Recommendations
- Remedial Measures (For Complainant)
- Future Compliance
- Monitoring Plan

### G. Committee Member Notes
Any comments or special observations of any of the committee members.

### H. Case Closure Details
- Date of which the case was closed
- Date on communication to Complainant
- Date of communication to Accused
- Additional notes in terms of case hearings and closure proceedings (Improvements)

## Usage Flow

1. **Start Inquiry:** When an inquiry is started, basic inquiry details are created
2. **Update Investigation Details:** As the investigation progresses, update the investigation report with evidence, findings, etc.
3. **Record Findings:** Update with final findings and recommendations
4. **Generate Report:** Generate the complete investigation report for review/submission
5. **Close Case:** Update case closure details and communicate to parties

## Audit Trail

All operations create audit log entries with:
- User ID of the person performing the action
- Action type (e.g., "investigation_report_updated", "investigation_report_generated")
- Table name ("inquiries")
- Record ID (inquiry ID)
- New values
- Marked as sensitive data

## Compliance Notes

- Investigation must be completed within 90 days from filing date (as per Section 11(3))
- Report must include all statutory requirements
- All evidence collection must maintain chain of custody
- Committee member notes ensure transparency
- Case closure communication to both parties is mandatory
