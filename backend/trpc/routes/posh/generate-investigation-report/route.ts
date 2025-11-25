import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const generateInvestigationReportProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
    })
  )
  .query(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    const inquiry = await db.getInquiry(complaint.id);

    if (!inquiry) {
      throw new Error('No inquiry found for this complaint');
    }

    const aggrievedWoman = complaint.aggrieved_woman_id 
      ? await db.getAggrievedWoman(complaint.aggrieved_woman_id)
      : null;

    const interimRelief = await db.getInterimRelief(complaint.id);
    const actionsTaken = await db.getActionsTaken(complaint.id);
    const timeline = await db.getComplaintTimeline(complaint.id);

    const reportData = {
      caseInformation: {
        caseId: complaint.complaint_id,
        caseTitle: `${complaint.harassment_type} - ${complaint.respondent_name}`,
        investigationPeriod: {
          from: inquiry.investigation_period_from || inquiry.inquiry_start_date,
          to: inquiry.investigation_period_to || inquiry.scheduled_completion_date,
        },
        filingDate: complaint.filing_date,
        incidentDate: complaint.incident_date,
        incidentTime: complaint.incident_time,
        incidentLocation: complaint.incident_location,
      },
      
      initialAssessment: {
        complaintClassification: inquiry.complaint_classification || 'Physical Assault/Sexual Harassment',
        complaintSummary: inquiry.complaint_summary || complaint.description,
        severity: complaint.severity,
        impact: complaint.impact_on_aggrieved,
      },
      
      investigationPlan: {
        keyIssuesInvestigated: inquiry.key_issues_investigated || [],
        factualEvidenceCollected: inquiry.factual_evidence_collected || '',
        witnessesInterviewed: inquiry.witnesses_examined || [],
      },
      
      investigation: {
        evidenceCollection: {
          evidenceItems: inquiry.evidence_items || [],
          documentsReviewed: inquiry.documents_reviewed || '',
          witnessesTestimony: inquiry.witnesses_testimony || '',
          evidenceCollectedBy: inquiry.evidence_collected_by || '',
          evidenceUploadedBy: inquiry.evidence_uploaded_by || '',
          evidenceUploadDate: inquiry.evidence_upload_date || null,
        },
        statements: {
          aggrievedStatementRecorded: inquiry.aggrieved_statement_recorded,
          respondentStatementRecorded: inquiry.respondent_statement_recorded,
        },
      },
      
      findingsOfInvestigation: {
        evidenceAnalysis: {
          factualFindingsUndisputed: inquiry.factual_findings_undisputed || '',
          factualFindingsDisputed: inquiry.factual_findings_disputed || '',
        },
        conclusion: inquiry.conclusion_of_investigation || '',
        findings: inquiry.findings,
      },
      
      recommendations: {
        remedialMeasures: inquiry.remedial_measures || inquiry.recommendations || '',
        futureCompliance: inquiry.future_compliance || '',
        monitoringPlan: inquiry.monitoring_plan || '',
        recommendedAction: inquiry.recommended_action || '',
      },
      
      committeeMemberNotes: inquiry.committee_member_notes || [],
      
      caseClosure: {
        caseClosureDate: inquiry.case_closure_date || null,
        dateCommunicationToComplainant: inquiry.date_communication_to_complainant || null,
        dateCommunicationToAccused: inquiry.date_communication_to_accused || null,
        additionalNotes: inquiry.additional_notes || '',
      },
      
      parties: {
        complainant: aggrievedWoman ? {
          name: complaint.is_anonymous ? 'Anonymous' : aggrievedWoman.name,
          employeeId: aggrievedWoman.employee_id,
          department: aggrievedWoman.department,
          designation: aggrievedWoman.designation,
        } : {
          name: 'Anonymous',
          trackingId: complaint.tracking_id,
        },
        respondent: {
          name: complaint.respondent_name,
          designation: complaint.respondent_designation,
          department: complaint.respondent_department,
          relation: complaint.respondent_relation,
        },
      },
      
      timeline: timeline.map((t) => ({
        eventType: t.event_type,
        eventDate: t.event_date,
        description: t.description,
        daysElapsedSinceFiling: t.days_elapsed_since_filing,
        isStatutoryDeadline: t.is_statutory_deadline,
      })),
      
      actionsTaken: actionsTaken.map((a: any) => ({
        actionCategory: a.action_category,
        actionType: a.action_type,
        recommendedDate: a.action_recommended_date,
        implementationDate: a.action_implementation_date,
        isImplemented: a.is_implemented,
      })),
      
      interimRelief: interimRelief ? {
        reliefType: interimRelief.relief_type,
        reliefDetails: interimRelief.relief_details,
        grantedDate: interimRelief.granted_date,
        implementedDate: interimRelief.implemented_date,
        status: interimRelief.status,
      } : null,
      
      metadata: {
        reportGeneratedDate: new Date().toISOString(),
        reportGeneratedBy: ctx.user?.id,
        daysSinceFiling: Math.floor(
          (new Date().getTime() - complaint.filing_date.getTime()) / (1000 * 60 * 60 * 24)
        ),
        isWithinSLA: Math.floor(
          (new Date().getTime() - complaint.filing_date.getTime()) / (1000 * 60 * 60 * 24)
        ) <= 90,
      },
    };

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'investigation_report_generated',
      table_name: 'inquiries',
      record_id: inquiry.id,
      new_value: { complaint_id: complaint.complaint_id },
      is_sensitive_data: true,
    });

    return reportData;
  });
