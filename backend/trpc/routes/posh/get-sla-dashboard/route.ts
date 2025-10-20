import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const getSLADashboardProcedure = protectedProcedure
  .input(
    z.object({
      organization_id: z.string(),
    })
  )
  .query(async ({ input }) => {
    const slaComplaints = await db.getActiveSLAComplaints(input.organization_id);

    const overdueAcknowledgments = slaComplaints.filter(
      c => c.sla_status === 'acknowledgment_overdue'
    ).length;

    const overdueInquiries = slaComplaints.filter(
      c => c.sla_status === 'inquiry_overdue'
    ).length;

    const pendingActions = slaComplaints.filter(
      c => c.sla_status === 'action_pending'
    ).length;

    const onTrack = slaComplaints.filter(
      c => c.sla_status === 'on_track'
    ).length;

    const totalActive = slaComplaints.length;

    const severityBreakdown = {
      severe: slaComplaints.filter(c => c.severity === 'severe').length,
      major: slaComplaints.filter(c => c.severity === 'major').length,
      moderate: slaComplaints.filter(c => c.severity === 'moderate').length,
      minor: slaComplaints.filter(c => c.severity === 'minor').length,
    };

    const statusBreakdown = {
      submitted: slaComplaints.filter(c => c.status === 'submitted').length,
      acknowledged: slaComplaints.filter(c => c.status === 'acknowledged').length,
      under_inquiry: slaComplaints.filter(c => c.status === 'under_inquiry').length,
      inquiry_completed: slaComplaints.filter(c => c.status === 'inquiry_completed').length,
      action_recommended: slaComplaints.filter(c => c.status === 'action_recommended').length,
      action_taken: slaComplaints.filter(c => c.status === 'action_taken').length,
    };

    return {
      summary: {
        total_active: totalActive,
        overdue_acknowledgments: overdueAcknowledgments,
        overdue_inquiries: overdueInquiries,
        pending_actions: pendingActions,
        on_track: onTrack,
      },
      severity_breakdown: severityBreakdown,
      status_breakdown: statusBreakdown,
      complaints: slaComplaints.map(c => ({
        complaint_id: c.complaint_id,
        filing_date: c.filing_date.toISOString(),
        status: c.status,
        severity: c.severity,
        respondent_name: c.respondent_name,
        days_since_filing: c.days_since_filing,
        sla_status: c.sla_status,
        sla_indicator: {
          color: c.sla_status === 'on_track' ? 'green' : c.sla_status === 'action_pending' ? 'amber' : 'red',
          label: c.sla_status === 'on_track' ? 'On Track' : 
                 c.sla_status === 'action_pending' ? 'Action Pending' :
                 c.sla_status === 'acknowledgment_overdue' ? 'Ack Overdue' : 'Inquiry Overdue',
        },
      })),
      alerts: [
        ...(overdueAcknowledgments > 0 ? [{
          type: 'critical' as const,
          message: `${overdueAcknowledgments} complaint(s) awaiting acknowledgment (>7 days)`,
        }] : []),
        ...(overdueInquiries > 0 ? [{
          type: 'critical' as const,
          message: `${overdueInquiries} inquiry(ies) overdue (>90 days)`,
        }] : []),
        ...(pendingActions > 0 ? [{
          type: 'warning' as const,
          message: `${pendingActions} action(s) pending implementation`,
        }] : []),
      ],
    };
  });
