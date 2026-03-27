import { publicProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

const witnessSchema = z.object({
  name: z.string(),
  designation: z.string().optional(),
  department: z.string().optional(),
  contact: z.string().optional(),
  statement_recorded: z.boolean().optional(),
});

export const createComplaintProcedure = publicProcedure
  .input(
    z.object({
      organization_id: z.string(),
      is_anonymous: z.boolean().default(false),
      aggrieved_woman: z.object({
        employee_id: z.string().optional(),
        name: z.string(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        department: z.string().optional(),
        designation: z.string().optional(),
        date_of_joining: z.string().optional(),
        reporting_manager: z.string().optional(),
        is_contract_employee: z.boolean().default(false),
        vendor_name: z.string().optional(),
        emergency_contact_name: z.string().optional(),
        emergency_contact_phone: z.string().optional(),
        preferred_language: z.string().default('English'),
        requires_support_person: z.boolean().default(false),
      }).optional(),
      filing_mode: z.enum(['written', 'email', 'verbal', 'online']),
      incident_date: z.string(),
      incident_time: z.string().optional(),
      incident_location: z.string(),
      harassment_type: z.enum([
        'physical_contact',
        'demand_sexual_favours',
        'sexually_coloured_remarks',
        'showing_pornography',
        'other_unwelcome_physical_verbal_nonverbal_conduct',
      ]),
      is_repeat_incident: z.boolean().default(false),
      previous_incident_details: z.string().optional(),
      respondent_name: z.string(),
      respondent_designation: z.string().optional(),
      respondent_department: z.string().optional(),
      respondent_relation: z.enum(['supervisor', 'colleague', 'client', 'visitor', 'third_party']).optional(),
      witness_details: z.array(witnessSchema).default([]),
      description: z.string().min(100, 'Description must be at least 100 characters'),
      severity: z.enum(['minor', 'moderate', 'major', 'severe']).optional(),
      impact_on_aggrieved: z.enum(['work_performance', 'mental_health', 'physical_health', 'multiple']).optional(),
    })
  )
  .mutation(async ({ input }) => {
    let aggrievedWomanId: string | undefined;

    if (!input.is_anonymous && input.aggrieved_woman) {
      const woman = await db.createAggrievedWoman({
        employee_id: input.aggrieved_woman.employee_id,
        name: input.aggrieved_woman.name,
        email: input.aggrieved_woman.email,
        phone: input.aggrieved_woman.phone,
        department: input.aggrieved_woman.department,
        designation: input.aggrieved_woman.designation,
        date_of_joining: input.aggrieved_woman.date_of_joining ? new Date(input.aggrieved_woman.date_of_joining) : undefined,
        reporting_manager: input.aggrieved_woman.reporting_manager,
        is_contract_employee: input.aggrieved_woman.is_contract_employee,
        vendor_name: input.aggrieved_woman.vendor_name,
        emergency_contact_name: input.aggrieved_woman.emergency_contact_name,
        emergency_contact_phone: input.aggrieved_woman.emergency_contact_phone,
        preferred_language: input.aggrieved_woman.preferred_language,
        requires_support_person: input.aggrieved_woman.requires_support_person,
      });
      aggrievedWomanId = woman.id;
    }

    const year = new Date().getFullYear();
    const location = 'HYD';
    const complaintId = await db.generateComplaintId(location, year);

    const trackingId = input.is_anonymous 
      ? `ANON-${location}-${year}-${Date.now().toString(36).toUpperCase()}`
      : undefined;

    const complaint = await db.createComplaint({
      complaint_id: complaintId,
      organization_id: input.organization_id,
      aggrieved_woman_id: aggrievedWomanId,
      filing_date: new Date(),
      filing_mode: input.filing_mode,
      is_anonymous: input.is_anonymous,
      tracking_id: trackingId,
      incident_date: new Date(input.incident_date),
      incident_time: input.incident_time,
      incident_location: input.incident_location,
      harassment_type: input.harassment_type,
      is_repeat_incident: input.is_repeat_incident,
      previous_incident_details: input.previous_incident_details,
      respondent_name: input.respondent_name,
      respondent_designation: input.respondent_designation,
      respondent_department: input.respondent_department,
      respondent_relation: input.respondent_relation,
      witness_details: input.witness_details,
      description: input.description,
      status: 'submitted',
      conciliation_opted: false,
      is_false_complaint: false,
      severity: input.severity,
      impact_on_aggrieved: input.impact_on_aggrieved,
    });

    await db.addAuditLog({
      user_id: aggrievedWomanId,
      action_type: 'complaint_created',
      table_name: 'complaints',
      record_id: complaint.id,
      new_value: { complaint_id: complaintId, status: 'submitted' },
      is_sensitive_data: true,
    });

    return {
      success: true,
      complaint_id: complaintId,
      tracking_id: trackingId,
      message: input.is_anonymous 
        ? 'Anonymous complaint filed successfully. Please save your tracking ID for future reference.'
        : 'Complaint filed successfully. You will receive acknowledgment within 7 working days.',
    };
  });
