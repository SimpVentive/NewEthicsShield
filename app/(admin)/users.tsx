import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Users, Plus, Search, MoreVertical, Mail, Phone, Upload, Gavel, ClipboardList, ChevronLeft, MapPin, Award, Briefcase, Calendar, X, File, UserPlus, UserCheck, Trash2, Image } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'employees' | 'investigators' | 'committees' | 'committee-members' | 'auditors';

type Employee = {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  department: string;
  designation: string;
  location: string;
  dateOfJoining: string;
  email: string;
  phone: string;
};

type Investigator = {
  id: string;
  name: string;
  email: string;
  phone: string;
  areas: ('POSH' | 'Financial Fraud' | 'Whistleblower' | 'Ethics')[];
  casesHandled: number;
  activeCases: number;
  experience: string;
  status: 'active' | 'inactive';
};

type CommitteeMember = {
  id: string;
  name: string;
  type: 'internal' | 'external';
  education: string;
  experience: string;
  specialization: string;
  email: string;
  phone: string;
  photo?: string;
  linkedinProfile?: string;
  committees: string[];
  status: 'active' | 'inactive';
};

type Committee = {
  id: string;
  name: string;
  category: 'POSH' | 'Financial Fraud' | 'Whistleblower' | 'Ethics';
  members: CommitteeMember[];
  chairperson: string;
  formed: string;
  status: 'active' | 'inactive';
};

type Auditor = {
  id: string;
  name: string;
  firm: string;
  email: string;
  phone: string;
  specialization: string[];
  certifications: string[];
  lastAudit: string;
  status: 'active' | 'inactive';
};

export default function UserManagement() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('employees');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const [mockEmployees] = useState<Employee[]>([
    { id: '1', employeeId: 'EMP001', firstName: 'Rahul', lastName: 'Sharma', department: 'HR', designation: 'Manager', location: 'Mumbai', dateOfJoining: '2020-01-15', email: 'rahul.sharma@company.com', phone: '+91 98765 43210' },
    { id: '2', employeeId: 'EMP002', firstName: 'Priya', lastName: 'Kumar', department: 'Finance', designation: 'Executive', location: 'Delhi', dateOfJoining: '2021-03-20', email: 'priya.kumar@company.com', phone: '+91 98765 43211' },
    { id: '3', employeeId: 'EMP003', firstName: 'Amit', lastName: 'Patel', department: 'IT', designation: 'Developer', location: 'Bangalore', dateOfJoining: '2019-07-10', email: 'amit.patel@company.com', phone: '+91 98765 43212' },
  ]);
  
  const [mockInvestigators, setMockInvestigators] = useState<Investigator[]>([
    { id: '1', name: 'Ramesh Kumar', email: 'investigator1@gmail.com', phone: '+91 98765 43210', areas: ['POSH', 'Ethics'], casesHandled: 25, activeCases: 3, experience: '8 years', status: 'active' },
    { id: '2', name: 'Anita Desai', email: 'investigator2@gmail.com', phone: '+91 98765 43211', areas: ['Financial Fraud', 'Whistleblower'], casesHandled: 18, activeCases: 2, experience: '5 years', status: 'active' },
  ]);
  
  const [mockCommittees, setMockCommittees] = useState<Committee[]>([
    {
      id: '1',
      name: 'POSH Committee - Mumbai',
      category: 'POSH',
      chairperson: 'Dr. Sunita Verma',
      formed: '2022-01-01',
      status: 'active',
      members: [
        { id: 'm1', name: 'Dr. Sunita Verma', type: 'internal', education: 'PhD Psychology', experience: '15 years', specialization: 'Gender Studies', email: 'sunita.v@company.com', phone: '+91 98765 43212', committees: ['POSH Committee - Mumbai'], status: 'active' },
        { id: 'm2', name: 'Adv. Meera Patel', type: 'external', education: 'LLB, LLM', experience: '12 years', specialization: 'Labour Law', email: 'meera.patel@legal.com', phone: '+91 98765 43213', linkedinProfile: 'https://linkedin.com/in/meerapatel', committees: ['POSH Committee - Mumbai'], status: 'active' },
      ]
    },
    {
      id: '2',
      name: 'Financial Fraud Committee',
      category: 'Financial Fraud',
      chairperson: 'CA. Rajesh Gupta',
      formed: '2021-06-15',
      status: 'active',
      members: [
        { id: 'm3', name: 'CA. Rajesh Gupta', type: 'internal', education: 'CA, MBA Finance', experience: '20 years', specialization: 'Forensic Accounting', email: 'rajesh.g@company.com', phone: '+91 98765 43214', committees: ['Financial Fraud Committee'], status: 'active' },
      ]
    },
  ]);
  
  const [mockAuditors, setMockAuditors] = useState<Auditor[]>([
    { id: '1', name: 'Ernst & Young India', firm: 'EY', email: 'ey.india@ey.com', phone: '+91 22 6192 0000', specialization: ['POSH Compliance', 'Ethics Audit'], certifications: ['ISO 9001', 'POSH Auditor Certified'], lastAudit: '2024-09-15', status: 'active' },
    { id: '2', name: 'KPMG India', firm: 'KPMG', email: 'contact@kpmg.com', phone: '+91 22 3090 0000', specialization: ['Financial Fraud', 'Compliance'], certifications: ['ISO 27001', 'CIA'], lastAudit: '2024-08-20', status: 'active' },
  ]);
  
  const [newInvestigator, setNewInvestigator] = useState({
    name: '',
    email: '',
    phone: '',
    experience: '',
  });
  
  const [newCommittee, setNewCommittee] = useState({
    name: '',
    category: 'POSH' as 'POSH' | 'Financial Fraud' | 'Whistleblower' | 'Ethics',
    chairperson: '',
    members: [] as { member: CommitteeMember; role: string }[],
  });

  const [memberSearch, setMemberSearch] = useState('');
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [showExternalMemberForm, setShowExternalMemberForm] = useState(false);
  const [tempExternalMember, setTempExternalMember] = useState<{
    name: string;
    email: string;
    phone: string;
    education: string;
    experience: string;
    specialization: string;
    linkedinProfile: string;
    photo: string;
    profileDocument: string;
  }>({
    name: '',
    email: '',
    phone: '',
    education: '',
    experience: '',
    specialization: '',
    linkedinProfile: '',
    photo: '',
    profileDocument: '',
  });
  
  const [newAuditor, setNewAuditor] = useState({
    name: '',
    firm: '',
    email: '',
    phone: '',
  });

  const [newEmployee, setNewEmployee] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    department: '',
    designation: '',
    location: '',
    dateOfJoining: '',
    email: '',
    phone: '',
  });

  const [newCommitteeMember, setNewCommitteeMember] = useState({
    name: '',
    type: 'internal' as 'internal' | 'external',
    education: '',
    experience: '',
    specialization: '',
    email: '',
    phone: '',
    photo: '',
    linkedinProfile: '',
  });
  
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>([]);
  const [selectedCertifications, setSelectedCertifications] = useState<string[]>([]);
  const [selectedCommittees, setSelectedCommittees] = useState<string[]>([]);

  const handleBulkUpload = () => {
    Alert.alert(
      'Bulk Upload',
      'Upload CSV/Excel file with columns: S.No, Employee ID, First Name, Last Name, Department, Designation, Location, Date of Joining\n\nThis would integrate with HRIS API for real-time sync.',
      [{ text: 'OK' }]
    );
  };

  const handleCreateInvestigator = () => {
    if (!newInvestigator.name || !newInvestigator.email || selectedAreas.length === 0) {
      Alert.alert('Error', 'Please fill all required fields and select at least one area');
      return;
    }
    const investigator: Investigator = {
      id: String(mockInvestigators.length + 1),
      ...newInvestigator,
      areas: selectedAreas as any,
      casesHandled: 0,
      activeCases: 0,
      status: 'active',
    };
    setMockInvestigators([...mockInvestigators, investigator]);
    setShowCreateModal(false);
    setNewInvestigator({ name: '', email: '', phone: '', experience: '' });
    setSelectedAreas([]);
    Alert.alert('Success', 'Investigator created successfully');
  };

  const handleCreateCommittee = () => {
    if (!newCommittee.name || !newCommittee.chairperson) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (newCommittee.members.length === 0) {
      Alert.alert('Error', 'Please add at least one committee member');
      return;
    }
    const committee: Committee = {
      id: String(mockCommittees.length + 1),
      name: newCommittee.name,
      category: newCommittee.category,
      chairperson: newCommittee.chairperson,
      formed: new Date().toISOString().split('T')[0],
      status: 'active',
      members: newCommittee.members.map(m => m.member),
    };
    setMockCommittees([...mockCommittees, committee]);
    setShowCreateModal(false);
    setNewCommittee({ name: '', category: 'POSH', chairperson: '', members: [] });
    Alert.alert('Success', 'Committee created successfully');
  };

  const handleAddMemberToCommittee = (member: CommitteeMember, role: string) => {
    const alreadyAdded = newCommittee.members.find(m => m.member.id === member.id);
    if (alreadyAdded) {
      Alert.alert('Error', 'This member is already added to the committee');
      return;
    }
    setNewCommittee({
      ...newCommittee,
      members: [...newCommittee.members, { member, role }],
    });
    setShowMemberSelector(false);
    setMemberSearch('');
  };

  const handleRemoveMemberFromCommittee = (memberId: string) => {
    setNewCommittee({
      ...newCommittee,
      members: newCommittee.members.filter(m => m.member.id !== memberId),
    });
  };

  const handleCreateExternalMember = () => {
    if (!tempExternalMember.name || !tempExternalMember.email || !tempExternalMember.education) {
      Alert.alert('Error', 'Please fill all required fields (Name, Email, Education)');
      return;
    }
    
    const newMember: CommitteeMember = {
      id: `ext_${Date.now()}`,
      name: tempExternalMember.name,
      email: tempExternalMember.email,
      phone: tempExternalMember.phone,
      type: 'external',
      education: tempExternalMember.education,
      experience: tempExternalMember.experience,
      specialization: tempExternalMember.specialization,
      linkedinProfile: tempExternalMember.linkedinProfile,
      photo: tempExternalMember.photo,
      committees: [],
      status: 'active',
    };
    
    handleAddMemberToCommittee(newMember, 'Member');
    setShowExternalMemberForm(false);
    setTempExternalMember({
      name: '',
      email: '',
      phone: '',
      education: '',
      experience: '',
      specialization: '',
      linkedinProfile: '',
      photo: '',
      profileDocument: '',
    });
    Alert.alert('Success', 'External member added successfully');
  };

  const handleCreateAuditor = () => {
    if (!newAuditor.name || !newAuditor.email || selectedSpecializations.length === 0) {
      Alert.alert('Error', 'Please fill all required fields and select specializations');
      return;
    }
    const auditor: Auditor = {
      id: String(mockAuditors.length + 1),
      ...newAuditor,
      specialization: selectedSpecializations,
      certifications: selectedCertifications,
      lastAudit: 'N/A',
      status: 'active',
    };
    setMockAuditors([...mockAuditors, auditor]);
    setShowCreateModal(false);
    setNewAuditor({ name: '', firm: '', email: '', phone: '' });
    setSelectedSpecializations([]);
    setSelectedCertifications([]);
    Alert.alert('Success', 'Auditor created successfully');
  };

  const handleCreateEmployee = () => {
    if (!newEmployee.employeeId || !newEmployee.firstName || !newEmployee.lastName) {
      Alert.alert('Error', 'Please fill all required fields (Employee ID, First Name, Last Name)');
      return;
    }
    Alert.alert('Success', 'This would create employee in system. In production, this would sync with HRIS API.');
    setShowCreateModal(false);
    setNewEmployee({
      employeeId: '',
      firstName: '',
      lastName: '',
      department: '',
      designation: '',
      location: '',
      dateOfJoining: '',
      email: '',
      phone: '',
    });
  };

  const handleCreateCommitteeMember = () => {
    if (!newCommitteeMember.name || !newCommitteeMember.email || !newCommitteeMember.education || selectedCommittees.length === 0) {
      Alert.alert('Error', 'Please fill all required fields (Name, Email, Education) and select at least one committee');
      return;
    }
    const member: CommitteeMember = {
      id: `m${Date.now()}`,
      ...newCommitteeMember,
      committees: selectedCommittees,
      status: 'active',
    };
    
    const updatedCommittees = mockCommittees.map(committee => {
      if (selectedCommittees.includes(committee.name)) {
        return {
          ...committee,
          members: [...committee.members, member],
        };
      }
      return committee;
    });
    
    setMockCommittees(updatedCommittees);
    setShowCreateModal(false);
    setNewCommitteeMember({
      name: '',
      type: 'internal',
      education: '',
      experience: '',
      specialization: '',
      email: '',
      phone: '',
      photo: '',
      linkedinProfile: '',
    });
    setSelectedCommittees([]);
    Alert.alert('Success', 'Committee member added successfully');
  };

  const allMembers = mockCommittees.flatMap(c => c.members).filter((member, index, self) => 
    self.findIndex(m => m.id === member.id) === index
  );

  const tabs = [
    { id: 'employees' as TabType, label: 'Employees', icon: Users, count: mockEmployees.length },
    { id: 'investigators' as TabType, label: 'Investigators', icon: Search, count: mockInvestigators.length },
    { id: 'committees' as TabType, label: 'Committees', icon: Gavel, count: mockCommittees.length },
    { id: 'committee-members' as TabType, label: 'Committee Members', icon: Award, count: allMembers.length },
    { id: 'auditors' as TabType, label: 'Auditors', icon: ClipboardList, count: mockAuditors.length },
  ];

  const filteredEmployees = mockEmployees.filter(emp => 
    `${emp.firstName} ${emp.lastName} ${emp.employeeId} ${emp.department}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredInvestigators = mockInvestigators.filter(inv => 
    inv.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCommittees = mockCommittees.filter(com => 
    com.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredAuditors = mockAuditors.filter(aud => 
    aud.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCommitteeMembers = allMembers.filter(mem => 
    mem.name.toLowerCase().includes(search.toLowerCase())
  );

  const areaOptions = ['POSH', 'Financial Fraud', 'Whistleblower', 'Ethics'];
  const specializationOptions = ['POSH Compliance', 'Financial Fraud Detection', 'Ethics Audit', 'Compliance Audit', 'Internal Audit'];
  const certificationOptions = ['ISO 9001', 'ISO 27001', 'POSH Auditor Certified', 'CIA', 'CFE', 'CISA'];

  const toggleSelection = (item: string, selectedList: string[], setSelectedList: (list: string[]) => void) => {
    if (selectedList.includes(item)) {
      setSelectedList(selectedList.filter(i => i !== item));
    } else {
      setSelectedList([...selectedList, item]);
    }
  };

  const renderEmployees = () => (
    <>
      {filteredEmployees.map((employee) => (
        <View key={employee.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
              <Users size={24} color="#1e3a8a" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{employee.firstName} {employee.lastName}</Text>
              <Text style={styles.cardSubtext}>{employee.employeeId}</Text>
            </View>
            <TouchableOpacity style={styles.menuButton}>
              <MoreVertical size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              <Briefcase size={14} color="#6b7280" />
              <Text style={styles.detailText}>{employee.designation} - {employee.department}</Text>
            </View>
            <View style={styles.detailRow}>
              <MapPin size={14} color="#6b7280" />
              <Text style={styles.detailText}>{employee.location}</Text>
            </View>
            <View style={styles.detailRow}>
              <Calendar size={14} color="#6b7280" />
              <Text style={styles.detailText}>Joined: {new Date(employee.dateOfJoining).toLocaleDateString('en-IN')}</Text>
            </View>
            <View style={styles.detailRow}>
              <Mail size={14} color="#6b7280" />
              <Text style={styles.detailText}>{employee.email}</Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={14} color="#6b7280" />
              <Text style={styles.detailText}>{employee.phone}</Text>
            </View>
          </View>
        </View>
      ))}
    </>
  );

  const renderInvestigators = () => (
    <>
      {filteredInvestigators.map((investigator) => (
        <View key={investigator.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatar, { backgroundColor: '#dbeafe' }]}>
              <Search size={24} color="#1e3a8a" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{investigator.name}</Text>
              <Text style={styles.cardSubtext}>{investigator.experience} experience</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: investigator.status === 'active' ? '#d1fae5' : '#fee2e2' }]}>
              <View style={[styles.statusDot, { backgroundColor: investigator.status === 'active' ? '#10b981' : '#ef4444' }]} />
              <Text style={[styles.statusText, { color: investigator.status === 'active' ? '#10b981' : '#ef4444' }]}>
                {investigator.status}
              </Text>
            </View>
          </View>
          
          <View style={styles.areasContainer}>
            <Text style={styles.areasLabel}>Mapped Areas:</Text>
            <View style={styles.areasChips}>
              {investigator.areas.map((area, idx) => (
                <View key={idx} style={styles.areaChip}>
                  <Text style={styles.areaChipText}>{area}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{investigator.casesHandled}</Text>
              <Text style={styles.statLabel}>Cases Handled</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{investigator.activeCases}</Text>
              <Text style={styles.statLabel}>Active Cases</Text>
            </View>
          </View>
          
          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              <Mail size={14} color="#6b7280" />
              <Text style={styles.detailText}>{investigator.email}</Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={14} color="#6b7280" />
              <Text style={styles.detailText}>{investigator.phone}</Text>
            </View>
          </View>
        </View>
      ))}
    </>
  );

  const renderCommittees = () => (
    <>
      {filteredCommittees.map((committee) => (
        <View key={committee.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatar, { backgroundColor: '#f3e8ff' }]}>
              <Gavel size={24} color="#7c3aed" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{committee.name}</Text>
              <Text style={styles.cardSubtext}>Chair: {committee.chairperson}</Text>
            </View>
            <View style={[styles.categoryBadge]}>
              <Text style={styles.categoryBadgeText}>{committee.category}</Text>
            </View>
          </View>
          
          <View style={styles.committeeInfo}>
            <Text style={styles.committeeLabel}>Formed: {new Date(committee.formed).toLocaleDateString('en-IN')}</Text>
            <Text style={styles.committeeLabel}>Members: {committee.members.length}</Text>
          </View>

          <View style={styles.membersContainer}>
            <Text style={styles.membersTitle}>Committee Members:</Text>
            {committee.members.map((member) => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberHeader}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <View style={[styles.memberTypeBadge, { backgroundColor: member.type === 'internal' ? '#dbeafe' : '#fef3c7' }]}>
                    <Text style={[styles.memberTypeText, { color: member.type === 'internal' ? '#1e3a8a' : '#92400e' }]}>
                      {member.type}
                    </Text>
                  </View>
                </View>
                <View style={styles.memberDetails}>
                  <View style={styles.detailRow}>
                    <Award size={12} color="#6b7280" />
                    <Text style={styles.detailTextSmall}>{member.education}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Briefcase size={12} color="#6b7280" />
                    <Text style={styles.detailTextSmall}>{member.experience} - {member.specialization}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Mail size={12} color="#6b7280" />
                    <Text style={styles.detailTextSmall}>{member.email}</Text>
                  </View>
                  {member.linkedinProfile && (
                    <View style={styles.detailRow}>
                      <File size={12} color="#0077b5" />
                      <Text style={[styles.detailTextSmall, { color: '#0077b5' }]}>LinkedIn Profile</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </>
  );

  const renderAuditors = () => (
    <>
      {filteredAuditors.map((auditor) => (
        <View key={auditor.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatar, { backgroundColor: '#d1fae5' }]}>
              <ClipboardList size={24} color="#059669" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{auditor.name}</Text>
              <Text style={styles.cardSubtext}>{auditor.firm}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: auditor.status === 'active' ? '#d1fae5' : '#fee2e2' }]}>
              <View style={[styles.statusDot, { backgroundColor: auditor.status === 'active' ? '#10b981' : '#ef4444' }]} />
              <Text style={[styles.statusText, { color: auditor.status === 'active' ? '#10b981' : '#ef4444' }]}>
                {auditor.status}
              </Text>
            </View>
          </View>
          
          <View style={styles.areasContainer}>
            <Text style={styles.areasLabel}>Specialization:</Text>
            <View style={styles.areasChips}>
              {auditor.specialization.map((spec, idx) => (
                <View key={idx} style={[styles.areaChip, { backgroundColor: '#d1fae5' }]}>
                  <Text style={[styles.areaChipText, { color: '#059669' }]}>{spec}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.areasContainer}>
            <Text style={styles.areasLabel}>Certifications:</Text>
            <View style={styles.areasChips}>
              {auditor.certifications.map((cert, idx) => (
                <View key={idx} style={[styles.areaChip, { backgroundColor: '#fef3c7' }]}>
                  <Text style={[styles.areaChipText, { color: '#92400e' }]}>{cert}</Text>
                </View>
              ))}
            </View>
          </View>
          
          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              <Calendar size={14} color="#6b7280" />
              <Text style={styles.detailText}>Last Audit: {auditor.lastAudit}</Text>
            </View>
            <View style={styles.detailRow}>
              <Mail size={14} color="#6b7280" />
              <Text style={styles.detailText}>{auditor.email}</Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={14} color="#6b7280" />
              <Text style={styles.detailText}>{auditor.phone}</Text>
            </View>
          </View>
        </View>
      ))}
    </>
  );

  const renderCommitteeMembers = () => (
    <>
      {filteredCommitteeMembers.map((member) => (
        <View key={member.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={[styles.avatar, { backgroundColor: '#fef3c7' }]}>
              <Award size={24} color="#92400e" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{member.name}</Text>
              <Text style={styles.cardSubtext}>{member.specialization}</Text>
            </View>
            <View style={[styles.memberTypeBadge, { backgroundColor: member.type === 'internal' ? '#dbeafe' : '#fef3c7' }]}>
              <Text style={[styles.memberTypeText, { color: member.type === 'internal' ? '#1e3a8a' : '#92400e' }]}>
                {member.type}
              </Text>
            </View>
          </View>

          <View style={styles.memberDetails}>
            <View style={styles.detailRow}>
              <Award size={14} color="#6b7280" />
              <Text style={styles.detailText}>{member.education}</Text>
            </View>
            <View style={styles.detailRow}>
              <Briefcase size={14} color="#6b7280" />
              <Text style={styles.detailText}>{member.experience}</Text>
            </View>
            <View style={styles.detailRow}>
              <Mail size={14} color="#6b7280" />
              <Text style={styles.detailText}>{member.email}</Text>
            </View>
            <View style={styles.detailRow}>
              <Phone size={14} color="#6b7280" />
              <Text style={styles.detailText}>{member.phone}</Text>
            </View>
            {member.linkedinProfile && (
              <View style={styles.detailRow}>
                <File size={14} color="#0077b5" />
                <Text style={[styles.detailText, { color: '#0077b5' }]}>LinkedIn Profile</Text>
              </View>
            )}
          </View>

          <View style={styles.areasContainer}>
            <Text style={styles.areasLabel}>Committees:</Text>
            <View style={styles.areasChips}>
              {member.committees.map((committee, idx) => (
                <View key={idx} style={styles.areaChip}>
                  <Text style={styles.areaChipText}>{committee}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      ))}
    </>
  );

  const renderCreateModal = () => {
    if (activeTab === 'employees') {
      return (
        <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>➕ Add Employee (Manual Entry)</Text>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <X size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.helperText}>Use Bulk Upload for multiple employees. This form is for individual entry only.</Text>
                
                <TextInput style={styles.input} placeholder="Employee ID*" value={newEmployee.employeeId} onChangeText={(text) => setNewEmployee({ ...newEmployee, employeeId: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="First Name*" value={newEmployee.firstName} onChangeText={(text) => setNewEmployee({ ...newEmployee, firstName: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Last Name*" value={newEmployee.lastName} onChangeText={(text) => setNewEmployee({ ...newEmployee, lastName: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Department" value={newEmployee.department} onChangeText={(text) => setNewEmployee({ ...newEmployee, department: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Designation" value={newEmployee.designation} onChangeText={(text) => setNewEmployee({ ...newEmployee, designation: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Location" value={newEmployee.location} onChangeText={(text) => setNewEmployee({ ...newEmployee, location: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Date of Joining (YYYY-MM-DD)" value={newEmployee.dateOfJoining} onChangeText={(text) => setNewEmployee({ ...newEmployee, dateOfJoining: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Email" value={newEmployee.email} onChangeText={(text) => setNewEmployee({ ...newEmployee, email: text })} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Phone" value={newEmployee.phone} onChangeText={(text) => setNewEmployee({ ...newEmployee, phone: text })} keyboardType="phone-pad" placeholderTextColor="#9ca3af" />
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateModal(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitButton} onPress={handleCreateEmployee}>
                  <Text style={styles.submitButtonText}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }

    if (activeTab === 'investigators') {
      return (
        <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>🔍 Create Investigator</Text>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <X size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <TextInput style={styles.input} placeholder="Full Name" value={newInvestigator.name} onChangeText={(text) => setNewInvestigator({ ...newInvestigator, name: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Email" value={newInvestigator.email} onChangeText={(text) => setNewInvestigator({ ...newInvestigator, email: text })} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Phone" value={newInvestigator.phone} onChangeText={(text) => setNewInvestigator({ ...newInvestigator, phone: text })} keyboardType="phone-pad" placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Experience (e.g., 8 years)" value={newInvestigator.experience} onChangeText={(text) => setNewInvestigator({ ...newInvestigator, experience: text })} placeholderTextColor="#9ca3af" />
                
                <Text style={styles.sectionLabel}>Mapped Areas (select one or more):</Text>
                <View style={styles.checkboxContainer}>
                  {areaOptions.map((area) => (
                    <TouchableOpacity
                      key={area}
                      style={[styles.checkbox, selectedAreas.includes(area) && styles.checkboxSelected]}
                      onPress={() => toggleSelection(area, selectedAreas, setSelectedAreas)}
                    >
                      <Text style={[styles.checkboxText, selectedAreas.includes(area) && styles.checkboxTextSelected]}>
                        {area}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateModal(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitButton} onPress={handleCreateInvestigator}>
                  <Text style={styles.submitButtonText}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }

    if (activeTab === 'committees') {
      const searchableMembers = allMembers.filter(m => 
        m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        m.email.toLowerCase().includes(memberSearch.toLowerCase())
      );

      return (
        <>
          <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>⚖️ Create Committee</Text>
                  <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                    <X size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  <TextInput 
                    style={styles.input} 
                    placeholder="Committee Name*" 
                    value={newCommittee.name} 
                    onChangeText={(text) => setNewCommittee({ ...newCommittee, name: text })} 
                    placeholderTextColor="#9ca3af" 
                  />
                  
                  <Text style={styles.sectionLabel}>Category*:</Text>
                  <View style={styles.checkboxContainer}>
                    {(['POSH', 'Financial Fraud', 'Whistleblower', 'Ethics'] as const).map((category) => (
                      <TouchableOpacity
                        key={category}
                        style={[styles.checkbox, newCommittee.category === category && styles.checkboxSelected]}
                        onPress={() => setNewCommittee({ ...newCommittee, category })}
                      >
                        <Text style={[styles.checkboxText, newCommittee.category === category && styles.checkboxTextSelected]}>
                          {category}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TextInput 
                    style={styles.input} 
                    placeholder="Chairperson Name*" 
                    value={newCommittee.chairperson} 
                    onChangeText={(text) => setNewCommittee({ ...newCommittee, chairperson: text })} 
                    placeholderTextColor="#9ca3af" 
                  />

                  <View style={styles.memberSection}>
                    <View style={styles.memberSectionHeader}>
                      <Text style={styles.sectionLabel}>Committee Members ({newCommittee.members.length})*:</Text>
                      <View style={styles.memberActionButtons}>
                        <TouchableOpacity 
                          style={styles.addMemberButton}
                          onPress={() => setShowMemberSelector(true)}
                        >
                          <UserPlus size={16} color="#1e3a8a" />
                          <Text style={styles.addMemberButtonText}>Add Existing</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.addMemberButton}
                          onPress={() => setShowExternalMemberForm(true)}
                        >
                          <UserPlus size={16} color="#059669" />
                          <Text style={styles.addExternalMemberButtonText}>Add External</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {newCommittee.members.length === 0 ? (
                      <View style={styles.emptyMembersState}>
                        <Users size={32} color="#9ca3af" />
                        <Text style={styles.emptyMembersText}>No members added yet</Text>
                        <Text style={styles.emptyMembersSubtext}>Add internal or external members to this committee</Text>
                      </View>
                    ) : (
                      <View style={styles.addedMembersList}>
                        {newCommittee.members.map((item, idx) => (
                          <View key={idx} style={styles.addedMemberCard}>
                            <View style={styles.addedMemberInfo}>
                              <View style={[styles.memberTypeBadge, { backgroundColor: item.member.type === 'internal' ? '#dbeafe' : '#fef3c7' }]}>
                                <Text style={[styles.memberTypeText, { color: item.member.type === 'internal' ? '#1e3a8a' : '#92400e' }]}>
                                  {item.member.type}
                                </Text>
                              </View>
                              <Text style={styles.addedMemberName}>{item.member.name}</Text>
                              <Text style={styles.addedMemberDetails}>{item.member.specialization}</Text>
                            </View>
                            <TouchableOpacity 
                              style={styles.removeMemberButton}
                              onPress={() => handleRemoveMemberFromCommittee(item.member.id)}
                            >
                              <Trash2 size={18} color="#ef4444" />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </ScrollView>

                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateModal(false)}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.submitButton} onPress={handleCreateCommittee}>
                    <Text style={styles.submitButtonText}>Create Committee</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={showMemberSelector} animationType="slide" transparent onRequestClose={() => setShowMemberSelector(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>👤 Select Member</Text>
                  <TouchableOpacity onPress={() => { setShowMemberSelector(false); setMemberSearch(''); }}>
                    <X size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                <View style={styles.searchContainer}>
                  <Search size={20} color="#6b7280" style={styles.searchIcon} />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search members by name or email..."
                    value={memberSearch}
                    onChangeText={setMemberSearch}
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                
                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  {searchableMembers.length === 0 ? (
                    <View style={styles.emptyMembersState}>
                      <Search size={32} color="#9ca3af" />
                      <Text style={styles.emptyMembersText}>No members found</Text>
                      <Text style={styles.emptyMembersSubtext}>Try a different search term</Text>
                    </View>
                  ) : (
                    searchableMembers.map((member) => (
                      <TouchableOpacity
                        key={member.id}
                        style={styles.selectableMemberCard}
                        onPress={() => handleAddMemberToCommittee(member, 'Member')}
                      >
                        <View style={styles.selectableMemberInfo}>
                          <View style={[styles.memberTypeBadge, { backgroundColor: member.type === 'internal' ? '#dbeafe' : '#fef3c7' }]}>
                            <Text style={[styles.memberTypeText, { color: member.type === 'internal' ? '#1e3a8a' : '#92400e' }]}>
                              {member.type}
                            </Text>
                          </View>
                          <Text style={styles.selectableMemberName}>{member.name}</Text>
                          <Text style={styles.selectableMemberEmail}>{member.email}</Text>
                          <Text style={styles.selectableMemberDetails}>{member.education} • {member.specialization}</Text>
                        </View>
                        <UserCheck size={20} color="#1e3a8a" />
                      </TouchableOpacity>
                    ))
                  )}
                </ScrollView>

                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.cancelButton} 
                    onPress={() => { setShowMemberSelector(false); setMemberSearch(''); }}
                  >
                    <Text style={styles.cancelButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Modal visible={showExternalMemberForm} animationType="slide" transparent onRequestClose={() => setShowExternalMemberForm(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>👔 Add External Member</Text>
                  <TouchableOpacity onPress={() => setShowExternalMemberForm(false)}>
                    <X size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  <Text style={styles.helperText}>External members are professionals from outside the organization with relevant expertise.</Text>

                  <TextInput 
                    style={styles.input} 
                    placeholder="Full Name*" 
                    value={tempExternalMember.name} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, name: text })} 
                    placeholderTextColor="#9ca3af" 
                  />
                  <TextInput 
                    style={styles.input} 
                    placeholder="Email*" 
                    value={tempExternalMember.email} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, email: text })} 
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor="#9ca3af" 
                  />
                  <TextInput 
                    style={styles.input} 
                    placeholder="Phone" 
                    value={tempExternalMember.phone} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, phone: text })} 
                    keyboardType="phone-pad"
                    placeholderTextColor="#9ca3af" 
                  />
                  
                  <TextInput 
                    style={styles.input} 
                    placeholder="Education* (e.g., LLB, MBA, PhD Psychology)" 
                    value={tempExternalMember.education} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, education: text })} 
                    placeholderTextColor="#9ca3af" 
                  />
                  <TextInput 
                    style={styles.input} 
                    placeholder="Experience (e.g., 15 years)" 
                    value={tempExternalMember.experience} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, experience: text })} 
                    placeholderTextColor="#9ca3af" 
                  />
                  <TextInput 
                    style={styles.input} 
                    placeholder="Specialization (e.g., Labour Law, Gender Studies)" 
                    value={tempExternalMember.specialization} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, specialization: text })} 
                    placeholderTextColor="#9ca3af" 
                  />

                  <Text style={styles.sectionLabel}>Optional Information:</Text>
                  
                  <View style={styles.uploadSection}>
                    <Text style={styles.uploadLabel}>Profile Photo:</Text>
                    <TouchableOpacity 
                      style={styles.uploadButton}
                      onPress={() => Alert.alert('Upload Photo', 'Photo upload functionality would be implemented here')}
                    >
                      <Image size={20} color="#1e3a8a" />
                      <Text style={styles.uploadButtonText}>Upload Photo</Text>
                    </TouchableOpacity>
                    {tempExternalMember.photo && <Text style={styles.uploadedText}>Photo uploaded ✓</Text>}
                  </View>

                  <View style={styles.uploadSection}>
                    <Text style={styles.uploadLabel}>Profile Document (Resume/CV):</Text>
                    <TouchableOpacity 
                      style={styles.uploadButton}
                      onPress={() => Alert.alert('Upload Document', 'Document upload functionality would be implemented here')}
                    >
                      <File size={20} color="#1e3a8a" />
                      <Text style={styles.uploadButtonText}>Upload Document</Text>
                    </TouchableOpacity>
                    {tempExternalMember.profileDocument && <Text style={styles.uploadedText}>Document uploaded ✓</Text>}
                  </View>

                  <TextInput 
                    style={styles.input} 
                    placeholder="LinkedIn Profile URL" 
                    value={tempExternalMember.linkedinProfile} 
                    onChangeText={(text) => setTempExternalMember({ ...tempExternalMember, linkedinProfile: text })} 
                    autoCapitalize="none"
                    placeholderTextColor="#9ca3af" 
                  />
                </ScrollView>

                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={styles.cancelButton} 
                    onPress={() => setShowExternalMemberForm(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.submitButton} 
                    onPress={handleCreateExternalMember}
                  >
                    <Text style={styles.submitButtonText}>Add Member</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </>
      );
    }

    if (activeTab === 'committee-members') {
      return (
        <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>👥 Add Committee Member</Text>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <X size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionLabel}>Member Type:</Text>
                <View style={styles.checkboxContainer}>
                  {(['internal', 'external'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.checkbox, newCommitteeMember.type === type && styles.checkboxSelected]}
                      onPress={() => setNewCommitteeMember({ ...newCommitteeMember, type })}
                    >
                      <Text style={[styles.checkboxText, newCommitteeMember.type === type && styles.checkboxTextSelected]}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TextInput style={styles.input} placeholder="Full Name*" value={newCommitteeMember.name} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, name: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Email*" value={newCommitteeMember.email} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, email: text })} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Phone" value={newCommitteeMember.phone} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, phone: text })} keyboardType="phone-pad" placeholderTextColor="#9ca3af" />
                
                <TextInput style={styles.input} placeholder="Education* (e.g., PhD Psychology, LLB)" value={newCommitteeMember.education} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, education: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Experience (e.g., 15 years)" value={newCommitteeMember.experience} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, experience: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Specialization (e.g., Gender Studies, Labour Law)" value={newCommitteeMember.specialization} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, specialization: text })} placeholderTextColor="#9ca3af" />
                
                {newCommitteeMember.type === 'external' && (
                  <>
                    <TextInput style={styles.input} placeholder="Photo URL (optional)" value={newCommitteeMember.photo} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, photo: text })} placeholderTextColor="#9ca3af" />
                    <TextInput style={styles.input} placeholder="LinkedIn Profile URL (optional)" value={newCommitteeMember.linkedinProfile} onChangeText={(text) => setNewCommitteeMember({ ...newCommitteeMember, linkedinProfile: text })} autoCapitalize="none" placeholderTextColor="#9ca3af" />
                  </>
                )}

                <Text style={styles.sectionLabel}>Assign to Committees (select one or more)*:</Text>
                <View style={styles.checkboxContainer}>
                  {mockCommittees.filter(c => c.status === 'active').map((committee) => (
                    <TouchableOpacity
                      key={committee.id}
                      style={[styles.checkbox, selectedCommittees.includes(committee.name) && styles.checkboxSelected]}
                      onPress={() => toggleSelection(committee.name, selectedCommittees, setSelectedCommittees)}
                    >
                      <Text style={[styles.checkboxText, selectedCommittees.includes(committee.name) && styles.checkboxTextSelected]}>
                        {committee.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateModal(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitButton} onPress={handleCreateCommitteeMember}>
                  <Text style={styles.submitButtonText}>Add Member</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }

    if (activeTab === 'auditors') {
      return (
        <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>📋 Add Auditor</Text>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <X size={24} color="#6b7280" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                <TextInput style={styles.input} placeholder="Auditor/Firm Name*" value={newAuditor.name} onChangeText={(text) => setNewAuditor({ ...newAuditor, name: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Firm Name (if individual auditor)" value={newAuditor.firm} onChangeText={(text) => setNewAuditor({ ...newAuditor, firm: text })} placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Email*" value={newAuditor.email} onChangeText={(text) => setNewAuditor({ ...newAuditor, email: text })} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#9ca3af" />
                <TextInput style={styles.input} placeholder="Phone" value={newAuditor.phone} onChangeText={(text) => setNewAuditor({ ...newAuditor, phone: text })} keyboardType="phone-pad" placeholderTextColor="#9ca3af" />
                
                <Text style={styles.sectionLabel}>Specialization (select one or more)*:</Text>
                <View style={styles.checkboxContainer}>
                  {specializationOptions.map((spec) => (
                    <TouchableOpacity
                      key={spec}
                      style={[styles.checkbox, selectedSpecializations.includes(spec) && styles.checkboxSelected]}
                      onPress={() => toggleSelection(spec, selectedSpecializations, setSelectedSpecializations)}
                    >
                      <Text style={[styles.checkboxText, selectedSpecializations.includes(spec) && styles.checkboxTextSelected]}>
                        {spec}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.sectionLabel}>Certifications (optional):</Text>
                <View style={styles.checkboxContainer}>
                  {certificationOptions.map((cert) => (
                    <TouchableOpacity
                      key={cert}
                      style={[styles.checkbox, selectedCertifications.includes(cert) && styles.checkboxSelected]}
                      onPress={() => toggleSelection(cert, selectedCertifications, setSelectedCertifications)}
                    >
                      <Text style={[styles.checkboxText, selectedCertifications.includes(cert) && styles.checkboxTextSelected]}>
                        {cert}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCreateModal(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.submitButton} onPress={handleCreateAuditor}>
                  <Text style={styles.submitButtonText}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }

    return null;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'User Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/(admin)/dashboard' as any)} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <tab.icon size={20} color={activeTab === tab.id ? '#ffffff' : '#6b7280'} />
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
              <View style={[styles.tabBadge, activeTab === tab.id && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, activeTab === tab.id && styles.tabBadgeTextActive]}>
                  {tab.count}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <View style={styles.buttonRow}>
          {activeTab === 'employees' && (
            <TouchableOpacity style={styles.secondaryButton} onPress={() => setShowCreateModal(true)}>
              <Plus size={20} color="#1e3a8a" />
              <Text style={styles.secondaryButtonText}>Add Individual</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.createButton, activeTab === 'employees' && { flex: 1 }]}
            onPress={() => {
              if (activeTab === 'employees') {
                handleBulkUpload();
              } else {
                setShowCreateModal(true);
              }
            }}
          >
            {activeTab === 'employees' ? (
              <><Upload size={20} color="#ffffff" /><Text style={styles.createButtonText}>Bulk Upload</Text></>
            ) : (
              <><Plus size={20} color="#ffffff" /><Text style={styles.createButtonText}>Add New</Text></>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'employees' && renderEmployees()}
        {activeTab === 'investigators' && renderInvestigators()}
        {activeTab === 'committees' && renderCommittees()}
        {activeTab === 'committee-members' && renderCommitteeMembers()}
        {activeTab === 'auditors' && renderAuditors()}
      </ScrollView>

      {renderCreateModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  tabsContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#1e3a8a',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  tabBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  tabBadgeTextActive: {
    color: '#ffffff',
  },
  header: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: '#1f2937',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    flex: 1,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#1e3a8a',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    flex: 1,
  },
  secondaryButtonText: {
    color: '#1e3a8a',
    fontSize: 15,
    fontWeight: '600' as any,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600' as any,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 2,
  },
  cardSubtext: {
    fontSize: 13,
    color: '#6b7280',
  },
  menuButton: {
    padding: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as any,
    textTransform: 'capitalize',
  },
  cardDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6b7280',
  },
  detailTextSmall: {
    fontSize: 12,
    color: '#6b7280',
  },
  areasContainer: {
    marginBottom: 12,
  },
  areasLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 8,
  },
  areasChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  areaChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
  },
  areaChipText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 12,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#f3e8ff',
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#7c3aed',
  },
  committeeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  committeeLabel: {
    fontSize: 13,
    color: '#6b7280',
  },
  membersContainer: {
    marginTop: 8,
  },
  membersTitle: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 8,
  },
  memberCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  memberTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  memberTypeText: {
    fontSize: 11,
    fontWeight: '600' as any,
    textTransform: 'uppercase',
  },
  memberDetails: {
    gap: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#1e3a8a',
  },
  modalScroll: {
    marginBottom: 20,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1f2937',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginTop: 8,
    marginBottom: 12,
  },
  checkboxContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  checkbox: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  checkboxSelected: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  checkboxText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  checkboxTextSelected: {
    color: '#ffffff',
  },
  helperText: {
    fontSize: 13,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 8,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#ffffff',
  },
  memberSection: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  memberSectionHeader: {
    flexDirection: 'column',
    marginBottom: 16,
    gap: 12,
  },
  memberActionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#1e3a8a',
    gap: 6,
    flex: 1,
    justifyContent: 'center',
  },
  addMemberButtonText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  addExternalMemberButtonText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#059669',
  },
  emptyMembersState: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyMembersText: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  emptyMembersSubtext: {
    fontSize: 13,
    color: '#9ca3af',
    textAlign: 'center',
  },
  addedMembersList: {
    gap: 8,
  },
  addedMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  addedMemberInfo: {
    flex: 1,
    gap: 4,
  },
  addedMemberName: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  addedMemberDetails: {
    fontSize: 12,
    color: '#6b7280',
  },
  removeMemberButton: {
    padding: 8,
  },
  selectableMemberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  selectableMemberInfo: {
    flex: 1,
    gap: 4,
  },
  selectableMemberName: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  selectableMemberEmail: {
    fontSize: 13,
    color: '#6b7280',
  },
  selectableMemberDetails: {
    fontSize: 12,
    color: '#9ca3af',
  },
  uploadSection: {
    marginBottom: 16,
  },
  uploadLabel: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    borderStyle: 'dashed',
    backgroundColor: '#f9fafb',
    gap: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '500' as any,
    color: '#1e3a8a',
  },
  uploadedText: {
    fontSize: 13,
    color: '#059669',
    marginTop: 8,
    fontWeight: '500' as any,
  },
});
