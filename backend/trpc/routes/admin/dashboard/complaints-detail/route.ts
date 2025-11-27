import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const complaintsDetailProcedure = protectedProcedure
  .input(
    z.object({
      filter: z.enum(['all', 'active', 'resolved', 'overdue']),
      timeFilter: z.enum(['7d', '30d', '90d', '1y', 'all']).optional(),
      category: z.string().optional(),
      location: z.string().optional(),
      sortBy: z.enum(['age', 'category', 'location', 'closureTime']).optional(),
    })
  )
  .query(async ({ input }) => {
    const { filter, timeFilter = '30d', category, location, sortBy } = input;
    console.log(category);
    const parsed = JSON.parse(category || "[]");

    if (Array.isArray(parsed)) {
      parsed.forEach(item => {
        console.log(item.id);
      });
    } else {
      console.log("Invalid category format", parsed);
    }
    const mockComplaintsByCategory = [
      { category: 'POSH', count: 45, percentage: 30.6 },
      { category: 'Financial Fraud', count: 38, percentage: 25.9 },
      { category: 'Discrimination', count: 25, percentage: 17.0 },
      { category: 'Harassment', count: 20, percentage: 13.6 },
      { category: 'Retaliation', count: 12, percentage: 8.2 },
      { category: 'Policy Violation', count: 7, percentage: 4.8 },
    ];

    const mockComplaintsByAge = [
      { ageRange: '0-7 days', count: 35, percentage: 23.8 },
      { ageRange: '8-15 days', count: 42, percentage: 28.6 },
      { ageRange: '16-30 days', count: 38, percentage: 25.9 },
      { ageRange: '31-60 days', count: 22, percentage: 15.0 },
      { ageRange: '60+ days', count: 10, percentage: 6.8 },
    ];

    const mockComplaintsByLocation = [
      { location: 'Mumbai HQ', count: 52, percentage: 35.4 },
      { location: 'Bangalore Office', count: 38, percentage: 25.9 },
      { location: 'Delhi NCR', count: 28, percentage: 19.0 },
      { location: 'Pune', count: 18, percentage: 12.2 },
      { location: 'Hyderabad', count: 11, percentage: 7.5 },
    ];

    const mockComplaintsByClosureTime = [
      { timeRange: '0-15 days', count: 28, percentage: 45.2 },
      { timeRange: '16-30 days', count: 20, percentage: 32.3 },
      { timeRange: '31-60 days', count: 10, percentage: 16.1 },
      { timeRange: '60+ days', count: 4, percentage: 6.5 },
    ];

    const mockCases = [
      {
        id: '1',
        caseId: 'POSH-2024-045',
        category: 'POSH',
        title: 'Sexual harassment complaint - Sales Department',
        status: filter === 'resolved' ? 'Closed' : filter === 'overdue' ? 'Pending Action' : 'Under Investigation',
        priority: 'High',
        location: 'Mumbai HQ',
        department: 'Sales',
        createdAt: '2024-01-15',
        daysOpen: filter === 'resolved' ? 0 : 45,
        daysToClose: filter === 'resolved' ? 38 : null,
        committee: filter === 'resolved' ? ['Dr. Sarah Johnson', 'Raj Kumar', 'Priya Sharma'] : null,
        action: filter === 'resolved' ? 'Respondent terminated, complainant compensation approved' : null,
        respondent: 'John Doe',
        investigator: 'ICC Team A',
      },
      {
        id: '2',
        caseId: 'FFR-2024-032',
        category: 'Financial Fraud',
        title: 'Expense manipulation - Finance',
        status: filter === 'resolved' ? 'Closed' : filter === 'overdue' ? 'Escalated' : 'Under Investigation',
        priority: 'High',
        location: 'Bangalore Office',
        department: 'Finance',
        createdAt: '2024-01-20',
        daysOpen: filter === 'resolved' ? 0 : 32,
        daysToClose: filter === 'resolved' ? 42 : null,
        committee: filter === 'resolved' ? ['CA Ramesh Verma', 'Anita Desai'] : null,
        action: filter === 'resolved' ? 'Warning issued, mandatory training, probation for 6 months' : null,
        respondent: 'Jane Smith',
        investigator: 'Financial Auditor',
      },
      {
        id: '3',
        caseId: 'DISC-2024-028',
        category: 'Discrimination',
        title: 'Gender discrimination in promotion',
        status: filter === 'resolved' ? 'Closed' : filter === 'overdue' ? 'Pending Review' : 'Investigation Started',
        priority: 'Medium',
        location: 'Delhi NCR',
        department: 'Engineering',
        createdAt: '2024-01-25',
        daysOpen: filter === 'resolved' ? 0 : 28,
        daysToClose: filter === 'resolved' ? 25 : null,
        committee: filter === 'resolved' ? ['Vikram Singh', 'Dr. Meena Iyer', 'Suresh Nair'] : null,
        action: filter === 'resolved' ? 'Policy review initiated, manager training mandated' : null,
        respondent: 'Mike Johnson',
        investigator: 'HR Investigation Team',
      },
      {
        id: '4',
        caseId: 'HAR-2024-019',
        category: 'Harassment',
        title: 'Workplace bullying - Operations',
        status: filter === 'resolved' ? 'Closed' : filter === 'overdue' ? 'Action Overdue' : 'Under Review',
        priority: 'Medium',
        location: 'Pune',
        department: 'Operations',
        createdAt: '2024-02-01',
        daysOpen: filter === 'resolved' ? 0 : 22,
        daysToClose: filter === 'resolved' ? 18 : null,
        committee: filter === 'resolved' ? ['Kavita Reddy', 'Amit Patel'] : null,
        action: filter === 'resolved' ? 'Written warning, team reassignment' : null,
        respondent: 'Robert Brown',
        investigator: 'ICC Team B',
      },
      {
        id: '5',
        caseId: 'RET-2024-015',
        category: 'Retaliation',
        title: 'Whistleblower retaliation',
        status: filter === 'resolved' ? 'Closed' : filter === 'overdue' ? 'SLA Breach' : 'Initial Assessment',
        priority: 'High',
        location: 'Mumbai HQ',
        department: 'Marketing',
        createdAt: '2024-02-05',
        daysOpen: filter === 'resolved' ? 0 : 18,
        daysToClose: filter === 'resolved' ? 52 : null,
        committee: filter === 'resolved' ? ['Neha Gupta', 'Sanjay Mehta', 'Dr. Lisa D\'Souza'] : null,
        action: filter === 'resolved' ? 'Respondent demoted, complainant protection measures implemented' : null,
        respondent: 'Emily Davis',
        investigator: 'Legal Team',
      },
      {
        id: '6',
        caseId: 'POL-2024-012',
        category: 'Policy Violation',
        title: 'Data privacy breach - IT',
        status: filter === 'resolved' ? 'Closed' : 'Under Investigation',
        priority: 'Low',
        location: 'Hyderabad',
        department: 'IT',
        createdAt: '2024-02-08',
        daysOpen: filter === 'resolved' ? 0 : 15,
        daysToClose: filter === 'resolved' ? 12 : null,
        committee: filter === 'resolved' ? ['Arjun Rao', 'Deepa Krishnan'] : null,
        action: filter === 'resolved' ? 'Mandatory security training, access privileges reviewed' : null,
        respondent: 'David Wilson',
        investigator: 'Security Team',
      },
    ];

    

    const filteredCases = mockCases.filter(c => {
      if (category && c.category !== category) return false;
      if (location && c.location !== location) return false;
      if (filter === 'active') return c.daysOpen > 0;
      if (filter === 'resolved') return c.status === 'Closed';
      if (filter === 'overdue') return c.priority === 'High' && c.daysOpen > 30;
      return true;
    });

    return {
      summary: {
        total: filter === 'all' ? 147 : filter === 'active' ? 82 : filter === 'resolved' ? 62 : 8,
        byCategory: mockComplaintsByCategory,
        byAge: mockComplaintsByAge,
        byLocation: mockComplaintsByLocation,
        byClosureTime: filter === 'resolved' || filter === 'all' ? mockComplaintsByClosureTime : [],
      },
      cases: filteredCases,
      stats: {
        avgClosureTime: 34,
        slaCompliance: 87,
        escalationRate: 12,
      }
    };
  });
