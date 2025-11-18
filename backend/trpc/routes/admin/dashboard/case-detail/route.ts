import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const caseDetailProcedure = publicProcedure
  .input(
    z.object({
      caseId: z.string(),
    })
  )
  .query(async ({ input }) => {
    const { caseId } = input;

    const mockCaseDetail = {
      id: '1',
      caseId: caseId,
      category: 'POSH',
      title: 'Sexual harassment complaint - Sales Department',
      description: 'Complainant reported unwanted advances and inappropriate comments by supervisor during team meetings and private conversations.',
      status: 'Under Investigation',
      priority: 'High',
      severity: 'Severe',
      location: 'Mumbai HQ',
      department: 'Sales',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-02-28T14:20:00Z',
      daysOpen: 45,
      slaDeadline: '2024-02-14',
      slaStatus: 'Breached',
      
      complainant: {
        id: 'EMP-2345',
        name: 'Anonymous',
        department: 'Sales',
        location: 'Mumbai HQ',
        designation: 'Senior Sales Executive',
      },
      
      respondent: {
        id: 'EMP-1234',
        name: 'John Doe',
        department: 'Sales',
        location: 'Mumbai HQ',
        designation: 'Sales Manager',
      },
      
      committee: [
        {
          id: 'ICC-001',
          name: 'Dr. Sarah Johnson',
          role: 'Presiding Officer',
          phone: '+91-9876543210',
          email: 'sarah.j@company.com',
          qualification: 'PhD in Psychology, 15 years HR experience',
          photo: null,
        },
        {
          id: 'ICC-002',
          name: 'Raj Kumar',
          role: 'Member',
          phone: '+91-9876543211',
          email: 'raj.k@company.com',
          qualification: 'MBA, Legal Compliance Expert',
          photo: null,
        },
        {
          id: 'EXT-001',
          name: 'Priya Sharma',
          role: 'External Member',
          phone: '+91-9876543212',
          email: 'priya.sharma@external.com',
          qualification: 'Social Worker, NGO Director',
          organization: 'Women Safety Initiative',
          photo: null,
          linkedin: 'https://linkedin.com/in/priyasharma',
        },
      ],
      
      investigator: {
        id: 'INV-001',
        name: 'Meera Desai',
        phone: '+91-9876543215',
        email: 'meera.d@company.com',
        areas: ['POSH', 'Harassment'],
        experience: '8 years investigation experience',
      },
      
      timeline: [
        {
          date: '2024-01-15T10:30:00Z',
          event: 'Complaint Filed',
          description: 'Initial complaint received through secure portal',
          actor: 'Complainant',
        },
        {
          date: '2024-01-16T09:00:00Z',
          event: 'Complaint Acknowledged',
          description: 'ICC acknowledged receipt and assigned case ID',
          actor: 'ICC Team',
        },
        {
          date: '2024-01-18T11:00:00Z',
          event: 'Investigation Started',
          description: 'Investigator assigned and preliminary inquiry initiated',
          actor: 'Meera Desai',
        },
        {
          date: '2024-01-25T14:30:00Z',
          event: 'Witness Statement Recorded',
          description: 'Three witness statements recorded',
          actor: 'Investigator',
        },
        {
          date: '2024-02-05T10:00:00Z',
          event: 'Respondent Interviewed',
          description: 'Respondent provided their statement and evidence',
          actor: 'ICC Panel',
        },
        {
          date: '2024-02-20T15:00:00Z',
          event: 'Additional Evidence Submitted',
          description: 'Email communications and CCTV footage reviewed',
          actor: 'Investigator',
        },
      ],
      
      documents: [
        { id: '1', name: 'Initial Complaint.pdf', type: 'application/pdf', uploadedAt: '2024-01-15T10:30:00Z', uploadedBy: 'Complainant' },
        { id: '2', name: 'Witness Statement 1.pdf', type: 'application/pdf', uploadedAt: '2024-01-25T14:30:00Z', uploadedBy: 'Investigator' },
        { id: '3', name: 'Email Evidence.pdf', type: 'application/pdf', uploadedAt: '2024-02-20T15:00:00Z', uploadedBy: 'Investigator' },
        { id: '4', name: 'Investigation Report Draft.pdf', type: 'application/pdf', uploadedAt: '2024-02-28T14:20:00Z', uploadedBy: 'ICC Team' },
      ],
      
      communications: [
        {
          id: '1',
          date: '2024-01-16T09:00:00Z',
          from: 'ICC',
          to: 'Complainant',
          subject: 'Complaint Acknowledgment',
          type: 'Email',
        },
        {
          id: '2',
          date: '2024-01-18T11:00:00Z',
          from: 'ICC',
          to: 'Respondent',
          subject: 'Notice of Complaint',
          type: 'Email',
        },
        {
          id: '3',
          date: '2024-02-01T10:00:00Z',
          from: 'Investigator',
          to: 'Witnesses',
          subject: 'Request for Statement',
          type: 'Email',
        },
      ],
      
      actions: [
        {
          id: '1',
          action: 'Interim Protection Measures',
          description: 'Complainant moved to different team, no direct reporting to respondent',
          takenBy: 'HR',
          takenAt: '2024-01-17T12:00:00Z',
        },
        {
          id: '2',
          action: 'Respondent Placed on Leave',
          description: 'Administrative leave pending investigation outcome',
          takenBy: 'HR Head',
          takenAt: '2024-02-06T10:00:00Z',
        },
      ],
      
      findings: {
        status: 'Draft',
        summary: 'Preliminary findings indicate pattern of inappropriate behavior. Multiple corroborating witness testimonies received.',
        evidence: [
          'Email communications showing inappropriate personal messages',
          'Three independent witness statements',
          'CCTV footage showing unwanted physical contact',
        ],
        recommendation: 'Case to proceed to full inquiry. Recommend termination if findings confirmed.',
      },
    };

    return mockCaseDetail;
  });
