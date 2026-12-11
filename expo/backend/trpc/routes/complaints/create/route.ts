import { v4 as uuidv4 } from 'uuid';
import {  z } from 'zod';
import { publicProcedure, userProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';
import nodemailer from 'nodemailer';

const createComplaintSchema = z.object({
  userId: z.string().optional(),
  reportType: z.enum(['complaint', 'safety']).optional(),
  categoryId: z.string(),
  categoryName: z.string().optional(),
  subCategoryId: z.string(),
  title: z.string(),
  description: z.string(),
  location: z.string().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
  severity: z.enum(['low', 'medium', 'high']).nullable().optional(),
  personInvolved: z.string().optional(),
  isAnonymous: z.boolean(),
  userName: z.string().optional(),
  people: z.array(
    z.object({
      name: z.string(),
      role: z.string(),
      department: z.string().optional(),
      location: z.string().optional(),
      employeeId: z.string().regex(/^[1-9]\d{0,5}$/, 'Employee ID must be a number from 1 to 9999').optional(),
    })
  ),
  evidence: z.array(
    z.object({
      name: z.string(),
      size: z.number().int().optional(),
      type: z.string().optional(),
      url: z.string(),
    })
  ).optional(),
});

// Reporters type only the number (20). It is stored as EMP + 6 digits (EMP000020).
function toStoredPeople<T extends { employeeId?: string }>(people: T[]) {
  return people.map((p) => ({
    ...p,
    employeeId: p.employeeId ? `EMP${p.employeeId.padStart(6, '0')}` : undefined,
  }));
}

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SES_HOST || "email-smtp.us-east-1.amazonaws.com", // Change region if needed
    port: 587, // 465 for secure SSL, 587 for STARTTLS
    secure: false, // true for port 465
    auth: {
      user: process.env.SES_USER, // SMTP Username from AWS SES
      pass: process.env.SES_PASS, // SMTP Password from AWS SES
    },
  });
};


const generateReferenceNumber = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `COMP-${timestamp}-${random}`.toUpperCase();
};

const formatComplaintEmail = (complaint: any, referenceNumber: string) => {
  const complaintTypeLabels: Record<string, string> = {
    'financial_misconduct': 'Financial Misconduct',
    'harassment_discrimination': 'Harassment & Discrimination',
    'safety_violations': 'Safety Violations',
    'data_privacy_breach': 'Data Privacy Breach',
    'corruption_bribery': 'Corruption & Bribery',
    'other': 'Other'
  };
  const reportType = complaint.reportType || 'complaint';
  const severityLabels: Record<string, string> = {
    'low': 'Low',
    'medium': 'Medium',
    'high': 'High',
    'critical': 'Critical'
  };

  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>New Complaint Submission</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .content { padding: 20px; }
        .field { margin-bottom: 15px; }
        .label { font-weight: bold; color: #555; }
        .value { margin-top: 5px; }
        .severity-high { color: #dc3545; font-weight: bold; }
        .severity-critical { color: #dc3545; font-weight: bold; background-color: #f8d7da; padding: 2px 6px; border-radius: 4px; }
        .anonymous { background-color: #fff3cd; padding: 10px; border-radius: 4px; border-left: 4px solid #ffc107; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; font-size: 12px; color: #6c757d; }
    </style>
</head>
<body>
    <div class="header">
        <h2>🚨 New Complaint Submission</h2>
        <p><strong>Reference Number:</strong> ${referenceNumber}</p>
        <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="content">
        ${complaint.isAnonymous ? '<div class="anonymous"><strong>⚠️ ANONYMOUS SUBMISSION</strong><br>The identity of the complainant is protected.</div>' : ''}
        
        <div class="field">
            <div class="label">Complaint Type:</div>
            <div class="value">${reportType}</div>
        </div>
        ${complaint.categoryName ? `
        <div class="field">
            <div class="label">Category:</div>
            <div class="value">${complaint.categoryName}</div>
        </div>
        ` : ''}
        ${complaint.subCategoryId ? `
        <div class="field">
            <div class="label">Sub-Category:</div>
            <div class="value">${complaint.subCategoryId}</div>
        </div>
        ` : ''}

        
        ${complaint.severity ? `
        <div class="field">
            <div class="label">Severity Level:</div>
            <div class="value ${complaint.severity === 'high' ? 'severity-high' : complaint.severity === 'critical' ? 'severity-critical' : ''}">
                ${severityLabels[complaint.severity] || complaint.severity}
            </div>
        </div>
        ` : ''}
        
        <div class="field">
            <div class="label">Incident Date:</div>
            <div class="value">${complaint.date}</div>
        </div>
        
        <div class="field">
            <div class="label">Details:</div>
            <div class="value" style="white-space: pre-wrap; background-color: #f8f9fa; padding: 15px; border-radius: 4px;">${complaint.description}</div>
        </div>
        
        ${complaint.people.length > 0 ? `
        <div class="field">
            <div class="label">People Involved:</div>
            <div class="value">
                <ul>
                    ${complaint.people.map((person: any) => `
                        <li>
                            <strong>${person.name}</strong>
                            ${person.employeeId ? `<br>Employee No: ${person.employeeId}` : ''}
                            ${person.role ? `<br>Role: ${person.role}` : ''}
                            ${person.department ? `<br>Department: ${person.department}` : ''}
                            ${person.location ? `<br>Location: ${person.location}` : ''}
                        </li>
                    `).join('')}
                </ul>
            </div>
        </div>
        ` : ''}
        
        ${complaint.evidence.length > 0 ? `
        <div class="field">
            <div class="label">Evidence Attached:</div>
            <div class="value">
                <ul>
                    ${complaint.evidence.map((file: any) => `
                        <li><a href="${file.url}">${file.name} (${(file.size / 1024).toFixed(1)} KB)</a></li>
                    `).join('')}
                </ul>
            </div>
        </div>
        ` : ''}
        
        ${!complaint.isAnonymous && complaint.userName ? `
        <div class="field">
            <div class="label">Submitted By:</div>
            <div class="value">
                <strong>${complaint.userName}</strong>
            </div>
        </div>
        ` : ''}
    </div>
    
    <div class="footer">
        <p>This complaint has been automatically logged in the system and will be reviewed by the appropriate committee.</p>
        <p><strong>Important:</strong> Please treat this information as confidential and handle according to company policies.</p>
    </div>
</body>
</html>
  `;
};


export const createComplaintProcedure = userProcedure
  .input(createComplaintSchema)
  .mutation(async ({ input }: { input: z.infer<typeof createComplaintSchema> }) => {
    console.log('[Create Report] Received report data:', {
      reportType: input.reportType || 'complaint',
      title: input.title,
      isAnonymous: input.isAnonymous,
      userName: input.userName,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      severity: input.severity,
      people: input.people.length,
      evidence: input.evidence?.length || 0,
    });

    const reportType = input.reportType || 'complaint';
    //const complaintId = `${reportType === 'safety' ? 'SAFE' : 'COMP'}-${Date.now()}`;
    const complaintId = `${input.categoryId.substring(0, 2).toUpperCase()}${input.subCategoryId.substring(0, 2).toUpperCase()}-${Date.now()}`;
    const trackingId = `TRACK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    try {
      const mysql = getMySQL();
      
      if (reportType === 'safety') {
        const categoriesJson = JSON.stringify(
          input.categoryId.split(',').map((id, index) => ({
            id: id.trim(),
            name: input.categoryName?.split(', ')[index] || 'Unknown'
          }))
        );
        
        const evidenceJson = input.evidence && input.evidence.length > 0
          ? JSON.stringify(input.evidence)
          : null;
        
        const peopleJson = input.people && input.people.length > 0
          ? JSON.stringify(toStoredPeople(input.people))
          : null;

        await mysql.execute(
          `INSERT INTO safety_reports (
            report_id, tracking_id, organization_id,
            user_id, reporter_name, is_anonymous,
            title, description, location,
            incident_date, incident_time,
            categories, severity,
            person_involved, people_involved,
            evidence_files, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            complaintId,
            trackingId,
            'b2c88101-7e1b-4e72-afc8-52eb86a670ca',
            input.userId || null,
            input.userName || 'Anonymous',
            input.isAnonymous,
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            input.time || null,
            categoriesJson,
            input.severity || 'low',
            input.personInvolved || null,
            peopleJson,
            evidenceJson,
            'pending'
          ]
        );

        console.log('[Create Report] Safety report persisted to database:', complaintId);

        if (input.severity === 'high') {
          console.log('[Create Report] Critical safety report detected — auto-triggering emergency escalation');
          try {
            const escalationId = uuidv4();
            const escalationRef = `ESC-${Date.now().toString(36).toUpperCase()}`;
            const slaDeadline = new Date(Date.now() + 48 * 60 * 60 * 1000);

            await mysql.execute(
              `CREATE TABLE IF NOT EXISTS emergency_escalations (
                id VARCHAR(36) PRIMARY KEY,
                escalation_ref VARCHAR(50) UNIQUE NOT NULL,
                case_id VARCHAR(255) NOT NULL,
                case_type ENUM('complaint', 'safety') NOT NULL,
                severity ENUM('critical', 'high') NOT NULL,
                trigger_reason TEXT NOT NULL,
                auto_triggered BOOLEAN DEFAULT FALSE,
                notify_roles JSON,
                emergency_services_flag BOOLEAN DEFAULT FALSE,
                lock_evidence BOOLEAN DEFAULT TRUE,
                sla_hours INT DEFAULT 48,
                sla_deadline DATETIME NOT NULL,
                status ENUM('triggered', 'acknowledged', 'in_progress', 'contained', 'resolved', 'closed') DEFAULT 'triggered',
                incident_location VARCHAR(500),
                risk_description TEXT,
                immediate_actions_taken TEXT,
                acknowledged_by VARCHAR(36),
                acknowledged_at DATETIME,
                resolved_by VARCHAR(36),
                resolved_at DATETIME,
                resolution_notes TEXT,
                created_by VARCHAR(36),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_case_id (case_id),
                INDEX idx_status (status),
                INDEX idx_severity (severity),
                INDEX idx_sla_deadline (sla_deadline)
              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
              []
            ).catch(() => {});

            await mysql.execute(
              `CREATE TABLE IF NOT EXISTS escalation_notifications (
                id VARCHAR(36) PRIMARY KEY,
                escalation_id VARCHAR(36) NOT NULL,
                role VARCHAR(50) NOT NULL,
                user_id VARCHAR(36),
                user_name VARCHAR(255),
                notification_type ENUM('sms', 'email', 'push', 'in_app') DEFAULT 'in_app',
                status ENUM('pending', 'sent', 'delivered', 'read', 'failed') DEFAULT 'pending',
                sent_at DATETIME,
                read_at DATETIME,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_escalation (escalation_id),
                INDEX idx_role (role)
              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
              []
            ).catch(() => {});

            await mysql.execute(
              `CREATE TABLE IF NOT EXISTS escalation_timeline (
                id VARCHAR(36) PRIMARY KEY,
                escalation_id VARCHAR(36) NOT NULL,
                event_type VARCHAR(100) NOT NULL,
                description TEXT,
                performed_by VARCHAR(36),
                performed_by_name VARCHAR(255),
                metadata JSON,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_escalation (escalation_id)
              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
              []
            ).catch(() => {});

            const notifyRoles = ['ehs_head', 'plant_head', 'security'];

            await mysql.execute(
              `INSERT INTO emergency_escalations (
                id, escalation_ref, case_id, case_type, severity,
                trigger_reason, auto_triggered, notify_roles,
                emergency_services_flag, lock_evidence,
                sla_hours, sla_deadline, status,
                incident_location, risk_description, created_by
              ) VALUES (?, ?, ?, 'safety', 'high', ?, TRUE, ?, FALSE, TRUE, 48, ?, 'triggered', ?, ?, ?)`,
              [
                escalationId,
                escalationRef,
                complaintId,
                `Auto-escalated: Safety report with HIGH severity — ${input.title}`,
                JSON.stringify(notifyRoles),
                slaDeadline,
                input.location || null,
                input.description.substring(0, 500),
                input.userId || null,
              ]
            );

            for (const role of notifyRoles) {
              const notifId = uuidv4();
              const roleUser = await mysql.queryOne<any>(
                `SELECT id, name FROM users WHERE role = ? AND is_active = TRUE LIMIT 1`,
                [role]
              ).catch(() => null);

              await mysql.execute(
                `INSERT INTO escalation_notifications (id, escalation_id, role, user_id, user_name, notification_type, status)
                 VALUES (?, ?, ?, ?, ?, 'in_app', 'sent')`,
                [notifId, escalationId, role, roleUser?.id || null, roleUser?.name || role]
              );
            }

            const timelineId = uuidv4();
            await mysql.execute(
              `INSERT INTO escalation_timeline (id, escalation_id, event_type, description, performed_by, performed_by_name, metadata)
               VALUES (?, ?, 'escalation_triggered', ?, ?, ?, ?)`,
              [
                timelineId,
                escalationId,
                `Auto-triggered emergency escalation for safety report ${complaintId}. Severity: HIGH. SLA: 48h rapid response.`,
                'system',
                'System',
                JSON.stringify({ severity: 'high', notifyRoles, slaHours: 48, lockEvidence: true }),
              ]
            );

            await mysql.execute(
              `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked BOOLEAN DEFAULT FALSE`,
              []
            ).catch(() => {});
            await mysql.execute(
              `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked_at DATETIME`,
              []
            ).catch(() => {});
            await mysql.execute(
              `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked_by VARCHAR(36)`,
              []
            ).catch(() => {});
            await mysql.execute(
              `UPDATE safety_reports SET evidence_locked = TRUE, evidence_locked_at = NOW(), evidence_locked_by = 'system' WHERE report_id = ?`,
              [complaintId]
            ).catch(() => {});

            console.log('[Create Report] Emergency escalation auto-triggered:', escalationRef);
          } catch (escError) {
            console.error('[Create Report] Failed to auto-trigger escalation:', escError);
          }
        }
      } else {

        const categoriesJson = JSON.stringify(
          input.categoryId.split(',').map((id, index) => ({
            id: id.trim(),
            name: input.categoryName?.split(', ')[index] || 'Unknown'
          }))
        );
        
        const evidenceJson = input.evidence && input.evidence.length > 0
          ? JSON.stringify(input.evidence)
          : null;
        
        const peopleJson = input.people && input.people.length > 0
          ? JSON.stringify(toStoredPeople(input.people))
          : null;
        console.log('[Create Report] POSH complaint prepared data:', 
            complaintId,
            trackingId,
            'b2c88101-7e1b-4e72-afc8-52eb86a670ca',
            input.userName || 'Anonymous',
            input.isAnonymous,
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            categoriesJson,
            peopleJson,
            evidenceJson,
            'pending'
          );
        const ccid = uuidv4();
        console.log(ccid)
        await mysql.execute(
          `INSERT INTO complaints (
            id, complaint_id, tracking_id, organization_id,
            user_id, reporter_name, is_anonymous,
            filing_mode, title, description, incident_location,
            incident_date, harassment_type, respondent_name,
            categories,
            people_involved,
            evidence_files, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ccid,
            complaintId,
            trackingId,
            'b2c88101-7e1b-4e72-afc8-52eb86a670ca',
            input.userId || null,
            input.userName || 'Anonymous',
            input.isAnonymous,
            'online',
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            'other_unwelcome_physical_verbal_nonverbal_conduct',
            'Not specified',
            categoriesJson,
            peopleJson,
            evidenceJson,
            'submitted'
          ]
        );
        // Insert evidence
      for (const file of input.evidence || []) {
        await mysql.query(
          `INSERT INTO documents 
            (id, complaint_id, file_name, file_size, file_type, file_path,category,uploaded_by) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            uuidv4(),
            ccid,
            file.name,
            file.size,
            file.type,
            file.url,
            categoriesJson,
            input.userId || null,
          ]
        );
      }
        console.log('[Create Report] POSH complaint report persisted to database:', complaintId);
      }


      // Create email transporter
      const transporter = createTransporter();
      
      // Format email content
      const emailHtml = formatComplaintEmail(input, complaintId);
      const recipients = process.env.SMTP_TO ? process.env.SMTP_TO.split(',').map(email => email.trim()) : [];
      const bccRecipients = process.env.SMTP_BCC_TO ? process.env.SMTP_BCC_TO.split(',').map(email => email.trim()) : [];
      let ccRecipients: string[] = [];
      if(input.categoryId==='posh-harassment') {
        ccRecipients = process.env.SMTP_POSH_TO ? process.env.SMTP_POSH_TO.split(',').map(email => email.trim()) : [];
      }
      // Email configuration
      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: recipients,
        cc: ccRecipients,
        bcc: bccRecipients,
        subject: `🚨 New Complaint Submission - ${complaintId}`,
        html: emailHtml,
        // Add text version for better compatibility
        text: `
        New Complaint Submission
        Reference: ${complaintId}
        Type: ${reportType}
        Date: ${input.date || new Date().toISOString().split('T')[0]}

        Details:
        ${input.description}

        ${input.isAnonymous ? 'This is an anonymous submission.' : `Submitted by: ${input.userName} (${input.userId})`}
                `,
      };
      
      // Send email
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        // Don't fail the entire submission if email fails
        // In production, you might want to queue this for retry
      }
      
      // Return success response
      return {
        success: true,
        complaintId: complaintId,
        trackingId: trackingId,
        message: `${reportType === 'safety' ? 'Safety report' : 'Complaint'} submitted successfully`,
      };
    } catch (error) {
      console.error('[Create Report] Database error:', error);
      throw new Error('Failed to submit report. Please try again.');
    }
  });
