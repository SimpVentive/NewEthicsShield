import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

const evidenceItemSchema = z.object({
  type: z.string(),
  description: z.string(),
  file_id: z.string().optional(),
  collected_by: z.string(),
  collected_date: z.string(),
});

const committeeNoteSchema = z.object({
  member_id: z.string(),
  member_name: z.string(),
  notes: z.string(),
  date: z.string(),
});

export const updateInvestigationReportProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      investigation_period_from: z.string().optional(),
      investigation_period_to: z.string().optional(),
      complaint_classification: z.string().optional(),
      complaint_summary: z.string().optional(),
      evidence_items: z.array(evidenceItemSchema).optional(),
      key_issues_investigated: z.array(z.string()).optional(),
      factual_evidence_collected: z.string().optional(),
      witnesses_testimony: z.string().optional(),
      documents_reviewed: z.string().optional(),
      evidence_collected_by: z.string().optional(),
      evidence_uploaded_by: z.string().optional(),
      evidence_upload_date: z.string().optional(),
      factual_findings_undisputed: z.string().optional(),
      factual_findings_disputed: z.string().optional(),
      conclusion_of_investigation: z.string().optional(),
      remedial_measures: z.string().optional(),
      future_compliance: z.string().optional(),
      monitoring_plan: z.string().optional(),
      committee_member_notes: z.array(committeeNoteSchema).optional(),
      case_closure_date: z.string().optional(),
      date_communication_to_complainant: z.string().optional(),
      date_communication_to_accused: z.string().optional(),
      additional_notes: z.string().optional(),
      updated_by: z.string(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    const inquiry = await db.getInquiry(complaint.id);

    if (!inquiry) {
      throw new Error('No inquiry found for this complaint');
    }

    const updateData: any = {};

    if (input.investigation_period_from) updateData.investigation_period_from = new Date(input.investigation_period_from);
    if (input.investigation_period_to) updateData.investigation_period_to = new Date(input.investigation_period_to);
    if (input.complaint_classification) updateData.complaint_classification = input.complaint_classification;
    if (input.complaint_summary) updateData.complaint_summary = input.complaint_summary;
    if (input.evidence_items) updateData.evidence_items = input.evidence_items;
    if (input.key_issues_investigated) updateData.key_issues_investigated = input.key_issues_investigated;
    if (input.factual_evidence_collected) updateData.factual_evidence_collected = input.factual_evidence_collected;
    if (input.witnesses_testimony) updateData.witnesses_testimony = input.witnesses_testimony;
    if (input.documents_reviewed) updateData.documents_reviewed = input.documents_reviewed;
    if (input.evidence_collected_by) updateData.evidence_collected_by = input.evidence_collected_by;
    if (input.evidence_uploaded_by) updateData.evidence_uploaded_by = input.evidence_uploaded_by;
    if (input.evidence_upload_date) updateData.evidence_upload_date = new Date(input.evidence_upload_date);
    if (input.factual_findings_undisputed) updateData.factual_findings_undisputed = input.factual_findings_undisputed;
    if (input.factual_findings_disputed) updateData.factual_findings_disputed = input.factual_findings_disputed;
    if (input.conclusion_of_investigation) updateData.conclusion_of_investigation = input.conclusion_of_investigation;
    if (input.remedial_measures) updateData.remedial_measures = input.remedial_measures;
    if (input.future_compliance) updateData.future_compliance = input.future_compliance;
    if (input.monitoring_plan) updateData.monitoring_plan = input.monitoring_plan;
    if (input.committee_member_notes) updateData.committee_member_notes = input.committee_member_notes;
    if (input.case_closure_date) updateData.case_closure_date = new Date(input.case_closure_date);
    if (input.date_communication_to_complainant) updateData.date_communication_to_complainant = new Date(input.date_communication_to_complainant);
    if (input.date_communication_to_accused) updateData.date_communication_to_accused = new Date(input.date_communication_to_accused);
    if (input.additional_notes) updateData.additional_notes = input.additional_notes;

    await db.updateInquiry(complaint.id, updateData);

    await db.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'investigation_report_updated',
      event_date: new Date(),
      performed_by_user_id: input.updated_by,
      description: 'Investigation report details updated',
      is_statutory_deadline: false,
      attachments: [],
    });

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'investigation_report_updated',
      table_name: 'inquiries',
      record_id: inquiry.id,
      new_value: updateData,
      is_sensitive_data: true,
    });

    return {
      success: true,
      message: 'Investigation report updated successfully',
    };
  });
