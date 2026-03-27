import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const getCaseDetailsProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
      caseType: z.enum(['complaint', 'safety']).optional(),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    
    const complaintsQuery = `
      SELECT 
        c.*,
        i.id as inquiry_id,
        i.inquiry_committee_members,
        i.inquiry_start_date,
        i.scheduled_completion_date,
        i.extension_requested,
        i.extension_granted,
        i.extension_days,
        i.aggrieved_statement_recorded,
        i.respondent_statement_recorded,
        i.witnesses_examined,
        i.findings,
        i.inquiry_report_submitted_date,
        i.recommendations,
        i.recommended_action,
        i.investigation_period_from,
        i.investigation_period_to,
        i.complaint_classification,
        i.complaint_summary,
        i.evidence_items,
        i.key_issues_investigated,
        i.factual_evidence_collected,
        i.witnesses_testimony,
        i.documents_reviewed,
        i.evidence_collected_by,
        i.evidence_uploaded_by,
        i.evidence_upload_date,
        i.factual_findings_undisputed,
        i.factual_findings_disputed,
        i.conclusion_of_investigation,
        i.remedial_measures,
        i.future_compliance,
        i.monitoring_plan,
        i.committee_member_notes,
        i.case_closure_date,
        i.date_communication_to_complainant,
        i.date_communication_to_accused,
        i.additional_notes
      FROM complaints c
      LEFT JOIN inquiries i ON c.id = i.complaint_id
      WHERE c.complaint_id = ? OR c.id = ?
    `;
    
    const safetyQuery = `
      SELECT 
        sr.*
      FROM safety_reports sr
      WHERE sr.report_id = ? OR sr.id = ?
    `;
    
    let caseData = await mysql.queryOne<any>(complaintsQuery, [input.caseId, input.caseId]);
    let caseType: 'complaint' | 'safety' = 'complaint';
    
    if (!caseData) {
      caseData = await mysql.queryOne<any>(safetyQuery, [input.caseId, input.caseId]);
      caseType = 'safety';
    }
    
    if (!caseData) {
      throw new Error('Case not found');
    }

    const timeline = caseType === 'complaint'
      ? await mysql.query<any>(
          `SELECT * FROM complaint_timeline WHERE complaint_id = ? ORDER BY event_date DESC`,
          [caseData.id]
        )
      : await mysql.query<any>(
          `SELECT * FROM safety_report_timeline WHERE safety_report_id = ? ORDER BY event_date DESC`,
          [caseData.id]
        );

    const documents = caseType === 'complaint'
      ? await mysql.query<any>(
          `SELECT * FROM documents WHERE complaint_id = ? ORDER BY upload_date DESC`,
          [caseData.id]
        )
      : [];

    const messages = caseType === 'complaint'
      ? await mysql.query<any>(
          `SELECT m.*, 
            sender.name as sender_name, 
            recipient.name as recipient_name 
           FROM messages m
           LEFT JOIN users sender ON m.sender_id = sender.id
           LEFT JOIN users recipient ON m.recipient_id = recipient.id
           WHERE m.complaint_id = ? 
           ORDER BY m.sent_at DESC`,
          [caseData.id]
        )
      : [];

    const committeeMembers = caseData.inquiry_committee_members
      ? await mysql.query<any>(
          `SELECT u.id, u.name, u.email, u.phone, u.department, u.designation, u.role
           FROM users u
           WHERE u.id IN (${caseData.inquiry_committee_members.map(() => '?').join(',')})`,
          caseData.inquiry_committee_members
        )
      : [];

    const investigator = caseType === 'safety' && caseData.assigned_investigator_id
      ? await mysql.queryOne<any>(
          `SELECT id, name, email, phone, department, designation, role FROM users WHERE id = ?`,
          [caseData.assigned_investigator_id]
        )
      : null;

    const actions = caseType === 'complaint'
      ? await mysql.query<any>(
          `SELECT * FROM actions_taken WHERE complaint_id = ? ORDER BY action_recommended_date DESC`,
          [caseData.id]
        )
      : [];

    const daysSinceFiling = caseType === 'complaint'
      ? Math.floor((Date.now() - new Date(caseData.filing_date).getTime()) / (1000 * 60 * 60 * 24))
      : Math.floor((Date.now() - new Date(caseData.submitted_at).getTime()) / (1000 * 60 * 60 * 24));

    const slaDeadline = caseType === 'complaint'
      ? new Date(new Date(caseData.filing_date).getTime() + 90 * 24 * 60 * 60 * 1000)
      : new Date(new Date(caseData.submitted_at).getTime() + 30 * 24 * 60 * 60 * 1000);

    const isOverdue = new Date() > slaDeadline;

    return {
      caseType,
      case: {
        id: caseData.id,
        caseId: caseType === 'complaint' ? caseData.complaint_id : caseData.report_id,
        trackingId: caseData.tracking_id,
        title: caseData.title,
        description: caseData.description,
        category: caseType === 'complaint' ? 'POSH Complaint' : 'Safety Report',
        subCategory: caseType === 'complaint' ? caseData.harassment_type : caseData.categories,
        status: caseData.status,
        priority: caseData.severity || 'medium',
        severity: caseData.severity,
        location: caseType === 'complaint' ? caseData.incident_location : caseData.location,
        department: caseData.respondent_department || '',
        createdAt: (caseType === 'complaint' ? caseData.filing_date : caseData.submitted_at) || new Date(),
        updatedAt: caseData.updated_at || new Date(),
        incidentDate: caseData.incident_date,
        incidentTime: caseData.incident_time,
        daysOpen: daysSinceFiling,
        slaDeadline: slaDeadline.toISOString(),
        slaStatus: isOverdue ? 'Breached' : 'On Track',
        isAnonymous: caseData.is_anonymous || false,
        complainant: caseType === 'complaint' ? {
          id: caseData.employee_id || 'N/A',
          name: caseData.is_anonymous ? 'Anonymous' : (caseData.reporter_name || 'Unknown'),
          department: caseData.respondent_department || '',
          designation: '',
        } : null,
        respondent: caseType === 'complaint' ? {
          id: '',
          name: caseData.respondent_name || 'Unknown',
          department: caseData.respondent_department || '',
          designation: caseData.respondent_designation || '',
        } : null,
        reporter: caseType === 'safety' ? {
          id: caseData.employee_id || 'N/A',
          name: caseData.is_anonymous ? 'Anonymous' : (caseData.reporter_name || 'Unknown'),
          department: '',
        } : null,
        peopleInvolved: caseData.people_involved || [],
        evidenceFiles: caseData.evidence_files || [],
        witnessDetails: caseData.witness_details || [],
      },
      inquiry: caseData.inquiry_id ? {
        id: caseData.inquiry_id,
        startDate: caseData.inquiry_start_date,
        scheduledCompletionDate: caseData.scheduled_completion_date,
        extensionRequested: caseData.extension_requested,
        extensionGranted: caseData.extension_granted,
        extensionDays: caseData.extension_days,
        aggrievedStatementRecorded: caseData.aggrieved_statement_recorded,
        respondentStatementRecorded: caseData.respondent_statement_recorded,
        witnessesExamined: caseData.witnesses_examined || [],
        findings: caseData.findings,
        reportSubmittedDate: caseData.inquiry_report_submitted_date,
        recommendations: caseData.recommendations,
        recommendedAction: caseData.recommended_action,
        investigationPeriodFrom: caseData.investigation_period_from,
        investigationPeriodTo: caseData.investigation_period_to,
        complaintClassification: caseData.complaint_classification,
        complaintSummary: caseData.complaint_summary,
        evidenceItems: caseData.evidence_items || [],
        keyIssuesInvestigated: caseData.key_issues_investigated || [],
        factualEvidenceCollected: caseData.factual_evidence_collected,
        witnessesTestimony: caseData.witnesses_testimony,
        documentsReviewed: caseData.documents_reviewed,
        evidenceCollectedBy: caseData.evidence_collected_by,
        evidenceUploadedBy: caseData.evidence_uploaded_by,
        evidenceUploadDate: caseData.evidence_upload_date,
        factualFindingsUndisputed: caseData.factual_findings_undisputed,
        factualFindingsDisputed: caseData.factual_findings_disputed,
        conclusionOfInvestigation: caseData.conclusion_of_investigation,
        remedialMeasures: caseData.remedial_measures,
        futureCompliance: caseData.future_compliance,
        monitoringPlan: caseData.monitoring_plan,
        committeeMemberNotes: caseData.committee_member_notes || [],
        caseClosureDate: caseData.case_closure_date,
        dateCommunicationToComplainant: caseData.date_communication_to_complainant,
        dateCommunicationToAccused: caseData.date_communication_to_accused,
        additionalNotes: caseData.additional_notes,
      } : null,
      investigation: caseType === 'safety' ? {
        rootCauseAnalysis: caseData.root_cause_analysis,
        correctiveActions: caseData.corrective_actions,
        contributingFactors: caseData.contributing_factors || [],
        investigationNotes: caseData.investigation_notes,
        investigationDeadline: caseData.investigation_deadline,
        investigationStartedAt: caseData.investigation_started_at,
        resolvedAt: caseData.resolved_at,
        closedAt: caseData.closed_at,
      } : null,
      committeeMembers: committeeMembers.map((member: any) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        department: member.department,
        designation: member.designation,
        role: member.role === 'presiding_officer' ? 'Presiding Officer' : 'Member',
      })),
      investigator,
      timeline: timeline.map((event: any) => ({
        id: event.id,
        date: event.event_date,
        event: event.event_type,
        description: event.description || '',
        actor: event.performed_by_user_id || 'System',
        metadata: event.metadata || event.attachments || {},
      })),
      documents: documents.map((doc: any) => ({
        id: doc.id,
        name: doc.file_name,
        type: doc.file_type,
        size: doc.file_size,
        path: doc.file_path,
        uploadedAt: doc.upload_date,
        uploadedBy: doc.uploaded_by,
        category: doc.category,
        isAdmissible: doc.is_admissible,
      })),
      communications: messages.map((msg: any) => ({
        id: msg.id,
        date: msg.sent_at,
        from: msg.sender_name,
        to: msg.recipient_name,
        subject: msg.subject,
        type: msg.message_type,
        status: msg.status,
      })),
      actions: actions.map((action: any) => ({
        id: action.id,
        category: action.action_category,
        type: action.action_type,
        recommendedDate: action.action_recommended_date,
        implementationDate: action.action_implementation_date,
        isImplemented: action.is_implemented,
        description: `${action.action_type.replace(/_/g, ' ')} - ${action.action_category}`,
      })),
    };
  });
