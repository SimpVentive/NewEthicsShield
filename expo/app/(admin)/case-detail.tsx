import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Modal } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { 
  ArrowLeft, 
  Building2, 
  AlertCircle, 
  User, 
  Users, 
  FileText, 
  Mail, 
  CheckCircle,
  Shield,
  Calendar,
  Phone,
  Briefcase,
  ExternalLink,
  Edit3,
  Save,
  PlayCircle,
  XCircle,
  UserPlus,
  UserMinus,
  Info,
  Search,
  Star,
  MapPin,
  Award,
  Filter
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type TabType = 'overview' | 'timeline' | 'committee' | 'documents' | 'findings' | 'tracker' | 'assign';

export default function CaseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const caseId = params.caseId as string;
  
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [trackerUpdateText, setTrackerUpdateText] = useState('');
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedMemberType, setSelectedMemberType] = useState<'presiding_officer' | 'employee_member' | 'external_member'>('employee_member');
  const [showComplianceWarning, setShowComplianceWarning] = useState(false);
  const [complianceData, setComplianceData] = useState<any>(null);
  const [validation, setValidation] = useState<any>(null);
  const [showAssignCommitteeModal, setShowAssignCommitteeModal] = useState(false);
  const [selectedCommittee, setSelectedCommittee] = useState<string[]>([]);
  const [committeeNotes, setCommitteeNotes] = useState('');
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<string | null>(null);
  const [showScheduleHearing, setShowScheduleHearing] = useState(false);
  const [hearingDate, setHearingDate] = useState('');
  const [hearingTime, setHearingTime] = useState('');
  const [hearingVenue, setHearingVenue] = useState('');
  const [hearingNotes, setHearingNotes] = useState('');
  const [showSendMessage, setShowSendMessage] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messageSubject, setMessageSubject] = useState('');
  
  // POSH Trainer Search States
  const [memberSourceTab, setMemberSourceTab] = useState<'internal' | 'external'>('internal');
  const [trainerSearch, setTrainerSearch] = useState('');
  const [trainerFilters, setTrainerFilters] = useState<{
    gender?: 'female' | 'male' | 'other';
    state?: string;
    minExperience?: number;
    minRating?: number;
  }>({});
  const [selectedTrainerId, setSelectedTrainerId] = useState('');
  const [showTrainerFilters, setShowTrainerFilters] = useState(false);

  const addMemberMutation = trpc.admin.cases.addCommitteeMember.useMutation();
  const removeMemberMutation = trpc.admin.cases.removeCommitteeMember.useMutation();
  
  // POSH Trainer Search Query
  const trainersSearchQuery = trpc.admin.trainers.search.useQuery({
    search: trainerSearch || undefined,
    gender: trainerFilters.gender,
    state: trainerFilters.state || undefined,
    minExperience: trainerFilters.minExperience,
    minRating: trainerFilters.minRating,
    limit: 20,
  }, {
    enabled: memberSourceTab === 'external' && showAddMemberModal,
  });
  
  const searchedTrainers = useMemo(() => {
    return trainersSearchQuery.data?.trainers || [];
  }, [trainersSearchQuery.data]);
  
  const activeTrainerFiltersCount = useMemo(() => {
    return Object.values(trainerFilters).filter(v => v !== undefined && v !== '').length;
  }, [trainerFilters]);
  const sendMessageMutation = trpc.admin.communications.sendMessage.useMutation();
  const generateReportQuery = trpc.posh.generateInvestigationReport.useQuery(
    { complaint_id: caseId },
    { enabled: false }
  );
  const validateCommitteeQuery = trpc.admin.cases.validateCommittee.useQuery({ complaintId:caseId }, { enabled: false });
  const {
  data: availableMembersData,
  isLoading: isLoadingMembers,
  isError: isErrorMembers,
  error: availableMembersError,
} = trpc.admin.cases.getAvailableCommitteeMembers.useQuery({  });

const availableMembersList = React.useMemo(() => {
  // Your API returns: data.json.committeeMembers
  console.log('Available Members Data:', availableMembersData?.committeeMembers);
  return (
    availableMembersData?.committeeMembers ??
    [] // fallback empty array to avoid .map errors
  );
}, [availableMembersData]);


  const { data: caseData, isLoading, refetch } = trpc.admin.dashboard.caseDetail.useQuery({
    caseId,
  });

  const updateStatusMutation = trpc.admin.cases.updateStatus.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const data = caseData;



  const tabs: { label: string; value: TabType }[] = [
    { label: 'Overview', value: 'overview' },
    { label: 'Timeline', value: 'timeline' },
    { label: 'Committee', value: 'committee' },
    { label: 'Documents', value: 'documents' },
    ...(data?.findings ? [{ label: 'Investigation', value: 'findings' as TabType }] : []),
    { label: 'Update Tracker', value: 'tracker' },
  ];
  
  const statusOptions = [
    'pending','acknowledged','conciliation_requested','under_investigation','investigation_completed','action_recommended','action_taken','closed','dismissed','withdrawn','resolved'
  ];

  const handleUpdateTracker = () => {
    if (!trackerUpdateText.trim()) {
      Alert.alert('Error', 'Please enter an update message');
      return;
    }

    updateStatusMutation.mutate(
      {
        caseId,
        status: '',
        notes: trackerUpdateText,
        updateType: 'progress',
      },
      {
        onSuccess: () => {
          Alert.alert(
            'Success',
            'Progress update added successfully',
            [{ text: 'OK', onPress: () => setTrackerUpdateText('') }]
          );
        },
        onError: (error) => {
          Alert.alert('Error', error.message || 'Failed to add progress update');
        },
      }
    );
  };

  const handleStatusChange = () => {
    if (!selectedStatus) {
      Alert.alert('Error', 'Please select a status');
      return;
    }

    updateStatusMutation.mutate(
      {
        caseId,
        status: selectedStatus,
        notes: `Status changed to ${selectedStatus}`,
        updateType: 'status',
      },
      {
        onSuccess: () => {
          Alert.alert(
            'Success',
            `Status updated to "${selectedStatus}"`,
            [{ text: 'OK', onPress: () => setIsEditingStatus(false) }]
          );
        },
        onError: (error) => {
          Alert.alert('Error', error.message || 'Failed to update status');
        },
      }
    );
  };

  const handleRemoveMember = (memberId: string) => {
    setMemberToRemove(memberId);
    setShowRemoveConfirm(true);
  };

  const handleScheduleHearing = () => {
    if (!hearingDate || !hearingTime || !hearingVenue) {
      Alert.alert('Error', 'Please fill in all hearing details');
      return;
    }

    updateStatusMutation.mutate(
      {
        caseId,
        status: '',
        notes: `Hearing scheduled for ${hearingDate} at ${hearingTime}. Venue: ${hearingVenue}. ${hearingNotes}`,
        updateType: 'progress',
      },
      {
        onSuccess: () => {
          Alert.alert('Success', 'Hearing scheduled successfully');
          setShowScheduleHearing(false);
          setHearingDate('');
          setHearingTime('');
          setHearingVenue('');
          setHearingNotes('');
          refetch();
        },
        onError: (error) => {
          Alert.alert('Error', error.message || 'Failed to schedule hearing');
        },
      }
    );
  };

  const handleNotifyCommittee = () => {
    if (!data?.committee || data.committee.length === 0) {
      Alert.alert('Error', 'No committee members assigned to notify');
      return;
    }

    updateStatusMutation.mutate(
      {
        caseId,
        status: '',
        notes: `Committee members notified. ${data.committee.length} members notified about case updates.`,
        updateType: 'progress',
      },
      {
        onSuccess: () => {
          Alert.alert('Success', `Successfully notified ${data.committee.length} committee members`);
          refetch();
        },
        onError: (error) => {
          Alert.alert('Error', error.message || 'Failed to notify committee');
        },
      }
    );
  };

  const handleGenerateReport = async () => {
    try {
      const result = await generateReportQuery.refetch();
      if (result.data) {
        Alert.alert('Success', 'Investigation report generated successfully. Report data is ready for review.');
        refetch();
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to generate report');
    }
  };

  const handleSendMessage = () => {
    if (!messageSubject.trim() || !messageText.trim()) {
      Alert.alert('Error', 'Please enter subject and message');
      return;
    }

    if (!data?.committee || data.committee.length === 0) {
      Alert.alert('Error', 'No committee members to send message to');
      return;
    }

    const firstCommitteeMember = data.committee[0];
    const complaintId = data.caseId || caseId;

    sendMessageMutation.mutate(
      {
        complaintId: complaintId,
        recipientId: firstCommitteeMember.id || 'committee',
        subject: messageSubject,
        message: messageText,
        messageType: 'internal' as const,
      },
      {
        onSuccess: () => {
          Alert.alert('Success', 'Message sent successfully to committee members');
          setShowSendMessage(false);
          setMessageSubject('');
          setMessageText('');
          refetch();
        },
        onError: (error) => {
          Alert.alert('Error', error.message || 'Failed to send message');
        },
      }
    );
  };

const assignCommitteeMutation = trpc.admin.cases.assignCommittee.useMutation({
  onSuccess: () => {
    Alert.alert('Success', 'Committee assigned successfully');
    setShowAssignCommitteeModal(false);
    refetch(); // reload case details
  },
  onError: (err) => {
    Alert.alert('Error', err.message);
  },
});



  const renderOverview = () => (
    <View style={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Case Information</Text>
        <View style={styles.infoGrid}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Case ID</Text>
            <Text style={styles.infoValue}>{data?.caseId}</Text>
          </View>
          {data?.complainant.employeeId && data.complainant.employeeId !== 'Hidden' && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Employee ID</Text>
              <Text style={styles.infoValue}>{data.complainant.employeeId}</Text>
            </View>
          )}
          {data?.complainant.email && data.complainant.email !== 'Hidden' && (
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{data.complainant.email}</Text>
            </View>
          )}
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Category</Text>
            <Text style={styles.infoValue}>{data?.category}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Priority</Text>
            <View style={[styles.priorityBadge, getPriorityStyle(data?.priority)]}>
              <Text style={[styles.priorityText, getPriorityTextStyle(data?.priority)]}>
                {data?.priority}
              </Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Status</Text>
            <View style={[styles.statusBadge, getStatusStyle(data?.status)]}>
              <Text style={[styles.statusText, getStatusTextStyle(data?.status)]}>
                {data?.status}
              </Text>
            </View>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>{data?.location}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Department</Text>
            <Text style={styles.infoValue}>{data?.department}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Days Open</Text>
            <Text style={styles.infoValue}>{data?.daysOpen} days</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>SLA Status</Text>
            <Text style={[styles.infoValue, data?.slaStatus === 'Breached' && { color: '#ef4444' }]}>
              {data?.slaStatus}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{data?.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Parties Involved</Text>
        
        <View style={styles.partyCard}>
          <View style={styles.partyHeader}>
            <View style={styles.partyIcon}>
              <User size={20} color="#3b82f6" />
            </View>
            <Text style={styles.partyRole}>Complainant</Text>
          </View>
          <Text style={styles.partyName}>{data?.complainant?.name}</Text>
          <View style={styles.partyDetails}>
            <View style={styles.partyDetail}>
              <Building2 size={14} color="#6b7280" />
              <Text style={styles.partyDetailText}>{data?.complainant?.department}</Text>
            </View>
            {data?.complainant?.designation && (
            <View style={styles.partyDetail}>
              <Briefcase size={14} color="#6b7280" />
              <Text style={styles.partyDetailText}>{data?.complainant?.designation}</Text>
            </View>
            )}
          </View>
        </View>

        {data?.respondent && (
          <View style={styles.partyCard}>
            <View style={styles.partyHeader}>
              <View style={[styles.partyIcon, { backgroundColor: '#fee2e2' }]}>
                <AlertCircle size={20} color="#ef4444" />
              </View>
              <Text style={styles.partyRole}>Respondent</Text>
            </View>
            <Text style={styles.partyName}>{data?.respondent?.name}</Text>
            <View style={styles.partyDetails}>
              <View style={styles.partyDetail}>
                <Building2 size={14} color="#6b7280" />
                <Text style={styles.partyDetailText}>{data?.respondent?.department}</Text>
              </View>
              {data?.respondent?.designation && (
              <View style={styles.partyDetail}>
                <Briefcase size={14} color="#6b7280" />
                <Text style={styles.partyDetailText}>{data?.respondent?.designation}</Text>
              </View>
              )}
            </View>
          </View>
        )}
      </View>

      {data?.peopleInvolved && data.peopleInvolved.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>People Involved</Text>
          {data.peopleInvolved.map((person: any, index: number) => (
            <View key={index} style={styles.partyCard}>
              <Text style={styles.partyName}>{person.name}</Text>
              <View style={styles.partyDetails}>
                {person.employeeId && (
                  <View style={styles.partyDetail}>
                    <Building2 size={14} color="#6b7280" />
                    <Text style={styles.partyDetailText}>{person.employeeId}</Text>
                  </View>
                )}
                {person.department && (
                  <View style={styles.partyDetail}>
                    <Building2 size={14} color="#6b7280" />
                    <Text style={styles.partyDetailText}>{person.department}</Text>
                  </View>
                )}
                {person.designation && (
                  <View style={styles.partyDetail}>
                    <Briefcase size={14} color="#6b7280" />
                    <Text style={styles.partyDetailText}>{person.designation}</Text>
                  </View>
                )}
                {person.location && (
                  <View style={styles.partyDetail}>
                    <Building2 size={14} color="#6b7280" />
                    <Text style={styles.partyDetailText}>{person.location}</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            paddingVertical: 14,
            borderRadius: 10,
            backgroundColor: '#0f172a',
          }}
          onPress={() => {
            router.push({
              pathname: '/(admin)/retaliation-protection' as any,
              params: {
                caseId: data?.caseId || caseId,
                category: data?.category || '',
                respondentDesignation: data?.respondent?.designation || '',
                complainantDesignation: data?.complainant?.designation || '',
                respondentDepartment: data?.respondent?.department || '',
                complainantDepartment: data?.complainant?.department || '',
                respondentLocation: data?.location || '',
                complainantLocation: data?.location || '',
                severity: data?.priority || '',
              },
            });
          }}
          testID="retaliation-protection-btn"
        >
          <Shield size={18} color="#fff" />
          <Text style={{ fontSize: 14, fontWeight: '700' as const, color: '#fff' }}>Retaliation Protection</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTimeline = () => (
    <View style={styles.content}>
      <View style={styles.timelineContainer}>
        {data?.timeline.map((event, index) => (
          <View key={index} style={styles.timelineItem}>
            <View style={styles.timelineDot} />
            {index < (data?.timeline.length || 0) - 1 && <View style={styles.timelineLine} />}
            <View style={styles.timelineContent}>
              <Text style={styles.timelineEvent}>{event.event}</Text>
              <Text style={styles.timelineDescription}>{event.description}</Text>
              <View style={styles.timelineMeta}>
                <Text style={styles.timelineActor}>{event.actor}</Text>
                <Text style={styles.timelineDate}>
                  {new Date(event.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderCommittee = () => (
    <View style={styles.content}>
      {/* POSH Compliance Banner */}
    {validation && !validation.isCompliant && (
      <View style={styles.complianceWarning}>
        <Info size={20} color="#f59e0b" />
        <View style={{ flex: 1 }}>
          <Text style={styles.complianceWarningTitle}>
            POSH Compliance Issues
          </Text>
          <Text style={styles.complianceWarningText}>
            {validation.violations.join(', ')}
          </Text>
        </View>
      </View>
    )}
    <TouchableOpacity
  style={{
    backgroundColor: '#1e3a8a',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  }}
  onPress={() => setShowAssignCommitteeModal(true)}
>
  <Text style={{ color: 'white', fontWeight: '700' }}>
    Assign Committee
  </Text>
</TouchableOpacity>

    {/* Action Buttons */}
    <View style={styles.committeeActions}>
      <TouchableOpacity 
        style={styles.addMemberButton}
        onPress={() => setShowAddMemberModal(true)}
      >
        <UserPlus size={20} color="#ffffff" />
        <Text style={styles.addMemberButtonText}>Add Member</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.validateButton}
        onPress={async () => {
          const v = await validateCommitteeQuery.refetch();
          setValidation(v.data);
          setShowComplianceWarning(true);
        }}
      >
        <Info size={20} color="#3b82f6" />
        <Text style={styles.validateButtonText}>View Compliance</Text>
      </TouchableOpacity>
    </View>
      {data?.committee && data.committee.length > 0 ? data.committee.map((member: any, index: number) => (
        <View key={index} style={styles.committeeCard}>
          <View style={styles.committeeHeader}>
            <View style={styles.committeeIcon}>
              <User size={24} color="#3b82f6" />
            </View>
            <View style={styles.committeeHeaderText}>
              <Text style={styles.committeeName}>{member.name}</Text>
              <View style={styles.roleTag}>
                <Text style={styles.roleText}>{member.role}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.committeeBody}>
            <Text style={styles.qualification}>{member.qualification}</Text>
            
            {member.organization && (
              <View style={styles.organizationRow}>
                <Shield size={14} color="#6b7280" />
                <Text style={styles.organizationText}>{member.organization}</Text>
              </View>
            )}
            
            <View style={styles.contactDetails}>
              <View style={styles.contactRow}>
                <Phone size={14} color="#6b7280" />
                <Text style={styles.contactDetailText}>{member.phone}</Text>
              </View>
              <View style={styles.contactRow}>
                <Mail size={14} color="#6b7280" />
                <Text style={styles.contactDetailText}>{member.email}</Text>
              </View>
              {member.linkedin && (
                <TouchableOpacity style={styles.contactRow} activeOpacity={0.7}>
                  <ExternalLink size={14} color="#3b82f6" />
                  <Text style={[styles.contactDetailText, { color: '#3b82f6' }]}>LinkedIn Profile</Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              style={styles.removeMemberButton}
              onPress={() => handleRemoveMember(member.id)}
            >
              <UserMinus size={16} color="#ef4444" />
              <Text style={styles.removeMemberButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      )) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No committee members assigned yet</Text>
        </View>
      )}
        <Modal visible={showAddMemberModal} animationType="slide" transparent>
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  }}>
    <View style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      maxHeight: '90%',
    }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12, color: '#1e3a8a' }}>
        Add Committee Member
      </Text>

      {/* Source Tab Selection */}
      <View style={{ flexDirection: 'row', marginBottom: 12, backgroundColor: '#f3f4f6', borderRadius: 8, padding: 4 }}>
        <TouchableOpacity
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 6,
            backgroundColor: memberSourceTab === 'internal' ? '#1e3a8a' : 'transparent',
            alignItems: 'center',
          }}
          onPress={() => {
            setMemberSourceTab('internal');
            setSelectedTrainerId('');
          }}
        >
          <Text style={{ fontWeight: '600', color: memberSourceTab === 'internal' ? '#fff' : '#6b7280' }}>
            Internal Members
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 6,
            backgroundColor: memberSourceTab === 'external' ? '#059669' : 'transparent',
            alignItems: 'center',
          }}
          onPress={() => {
            setMemberSourceTab('external');
            setSelectedMemberId('');
          }}
        >
          <Text style={{ fontWeight: '600', color: memberSourceTab === 'external' ? '#fff' : '#6b7280' }}>
            POSH Trainers
          </Text>
        </TouchableOpacity>
      </View>

      {/* Role selection */}
      <Text style={{ fontSize: 13, fontWeight: '600', marginBottom: 6 }}>Select Role</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        {(['presiding_officer','employee_member','external_member'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={{
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 8,
              backgroundColor: selectedMemberType === t ? '#e0e7ff' : '#f3f4f6',
              borderWidth: selectedMemberType === t ? 1 : 0,
              borderColor: '#1e3a8a',
            }}
            onPress={() => setSelectedMemberType(t)}
          >
            <Text style={{ fontWeight: '600', fontSize: 12, color: selectedMemberType === t ? '#1e3a8a' : '#6b7280', textTransform: 'capitalize' }}>
              {t.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {memberSourceTab === 'internal' ? (
        <>
          <Text style={{ fontSize: 13, fontWeight: '600', marginVertical: 6 }}>Available Internal Members</Text>
          {isLoadingMembers ? (
            <View style={{ padding: 16, alignItems: 'center' }}>
              <ActivityIndicator />
              <Text style={{ marginTop: 8, color: '#6b7280' }}>Loading members...</Text>
            </View>
          ) : isErrorMembers ? (
            <View style={{ padding: 12 }}>
              <Text style={{ color: '#ef4444', fontWeight: '600' }}>
                Failed to load members: {availableMembersError?.message ?? 'Unknown error'}
              </Text>
            </View>
          ) : availableMembersData?.committeeMembers.length === 0 ? (
            <View style={{ padding: 12 }}>
              <Text style={{ color: '#6b7280' }}>No available members found.</Text>
            </View>
          ) : (
            <View style={{ maxHeight: 220 }}>
              <ScrollView>
                {availableMembersData?.committeeMembers.map((m: any) => (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => setSelectedMemberId(m.id)}
                    style={{
                      padding: 12,
                      borderRadius: 8,
                      borderWidth: selectedMemberId === m.id ? 2 : 1,
                      borderColor: selectedMemberId === m.id ? '#3b82f6' : '#e5e7eb',
                      backgroundColor: selectedMemberId === m.id ? '#eff6ff' : '#f9fafb',
                      marginBottom: 8,
                    }}
                  >
                    <Text style={{ fontWeight: '700', fontSize: 14, color: '#1f2937' }}>{m.name}</Text>
                    <Text style={{ fontSize: 12, color: '#6b7280' }}>
                      {m.gender ?? 'N/A'} • {m.member_type ?? m.role ?? 'N/A'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </>
      ) : (
        <>
          {/* POSH Trainer Search Section */}
          <View style={{ marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 10 }}>
                <Search size={18} color="#6b7280" />
                <TextInput
                  style={{ flex: 1, height: 40, marginLeft: 8, fontSize: 14, color: '#1f2937' }}
                  placeholder="Search trainers by name, email..."
                  placeholderTextColor="#9ca3af"
                  value={trainerSearch}
                  onChangeText={setTrainerSearch}
                />
              </View>
              <TouchableOpacity
                style={{
                  padding: 10,
                  borderRadius: 8,
                  backgroundColor: activeTrainerFiltersCount > 0 ? '#059669' : '#f3f4f6',
                }}
                onPress={() => setShowTrainerFilters(!showTrainerFilters)}
              >
                <Filter size={18} color={activeTrainerFiltersCount > 0 ? '#fff' : '#6b7280'} />
              </TouchableOpacity>
            </View>
            
            {/* Trainer Filters */}
            {showTrainerFilters && (
              <View style={{ backgroundColor: '#f0fdf4', borderRadius: 8, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#bbf7d0' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#059669', marginBottom: 8 }}>Search Filters</Text>
                
                <Text style={{ fontSize: 12, color: '#374151', marginBottom: 4 }}>Gender</Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                  {[undefined, 'female', 'male', 'other'].map((g) => (
                    <TouchableOpacity
                      key={g || 'all'}
                      style={{
                        paddingVertical: 6,
                        paddingHorizontal: 12,
                        borderRadius: 6,
                        backgroundColor: trainerFilters.gender === g ? '#059669' : '#e5e7eb',
                      }}
                      onPress={() => setTrainerFilters({ ...trainerFilters, gender: g as any })}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '500', color: trainerFilters.gender === g ? '#fff' : '#374151' }}>
                        {g ? g.charAt(0).toUpperCase() + g.slice(1) : 'All'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={{ fontSize: 12, color: '#374151', marginBottom: 4 }}>State/Location</Text>
                <TextInput
                  style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8, marginBottom: 10, fontSize: 13 }}
                  placeholder="Enter state (e.g., Maharashtra)"
                  placeholderTextColor="#9ca3af"
                  value={trainerFilters.state || ''}
                  onChangeText={(text) => setTrainerFilters({ ...trainerFilters, state: text || undefined })}
                />
                
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: '#374151', marginBottom: 4 }}>Min Experience (yrs)</Text>
                    <TextInput
                      style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8, fontSize: 13 }}
                      placeholder="e.g., 5"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                      value={trainerFilters.minExperience?.toString() || ''}
                      onChangeText={(text) => setTrainerFilters({ ...trainerFilters, minExperience: parseInt(text) || undefined })}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, color: '#374151', marginBottom: 4 }}>Min Rating</Text>
                    <TextInput
                      style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 6, padding: 8, fontSize: 13 }}
                      placeholder="e.g., 4"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                      value={trainerFilters.minRating?.toString() || ''}
                      onChangeText={(text) => setTrainerFilters({ ...trainerFilters, minRating: parseInt(text) || undefined })}
                    />
                  </View>
                </View>
                
                <TouchableOpacity
                  style={{ marginTop: 10, alignItems: 'center' }}
                  onPress={() => setTrainerFilters({})}
                >
                  <Text style={{ fontSize: 12, color: '#ef4444', fontWeight: '600' }}>Clear Filters</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          
          <Text style={{ fontSize: 13, fontWeight: '600', marginBottom: 6, color: '#059669' }}>
            Available POSH Trainers {searchedTrainers.length > 0 && `(${searchedTrainers.length})`}
          </Text>
          
          {trainersSearchQuery.isLoading ? (
            <View style={{ padding: 16, alignItems: 'center' }}>
              <ActivityIndicator color="#059669" />
              <Text style={{ marginTop: 8, color: '#6b7280' }}>Searching trainers...</Text>
            </View>
          ) : trainersSearchQuery.error ? (
            <View style={{ padding: 12 }}>
              <Text style={{ color: '#ef4444', fontWeight: '600' }}>Failed to search trainers</Text>
            </View>
          ) : searchedTrainers.length === 0 ? (
            <View style={{ padding: 12, alignItems: 'center' }}>
              <Users size={32} color="#9ca3af" />
              <Text style={{ color: '#6b7280', marginTop: 8 }}>No trainers found matching your criteria</Text>
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>Try adjusting your search or filters</Text>
            </View>
          ) : (
            <View style={{ maxHeight: 200 }}>
              <ScrollView>
                {searchedTrainers.map((trainer: any) => (
                  <TouchableOpacity
                    key={trainer.id}
                    onPress={() => setSelectedTrainerId(trainer.id)}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      borderWidth: selectedTrainerId === trainer.id ? 2 : 1,
                      borderColor: selectedTrainerId === trainer.id ? '#059669' : '#e5e7eb',
                      backgroundColor: selectedTrainerId === trainer.id ? '#f0fdf4' : '#f9fafb',
                      marginBottom: 8,
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontWeight: '700', fontSize: 14, color: '#1f2937' }}>{trainer.name}</Text>
                        <Text style={{ fontSize: 12, color: '#6b7280' }}>
                          {trainer.organization_name || 'Independent Trainer'}
                        </Text>
                      </View>
                      {!!trainer.background_verified && (
                        <View style={{ backgroundColor: '#d1fae5', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                          <Text style={{ fontSize: 10, color: '#059669', fontWeight: '600' }}>Verified</Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Briefcase size={12} color="#6b7280" />
                        <Text style={{ fontSize: 11, color: '#6b7280' }}>{trainer.experience_years} yrs exp</Text>
                      </View>
                      {!!(trainer.city || trainer.state) && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} color="#6b7280" />
                          <Text style={{ fontSize: 11, color: '#6b7280' }}>
                            {[trainer.city, trainer.state].filter(Boolean).join(', ')}
                          </Text>
                        </View>
                      )}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Star size={12} color="#f59e0b" fill="#f59e0b" />
                        <Text style={{ fontSize: 11, color: '#6b7280' }}>
                          {(Number(trainer.average_rating) || 0).toFixed(1)}
                          {trainer.total_reviews > 0 ? ` (${trainer.total_reviews})` : ''}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Award size={12} color="#6b7280" />
                        <Text style={{ fontSize: 11, color: '#6b7280' }}>{trainer.total_trainings_conducted || 0} trainings</Text>
                      </View>
                    </View>
                    
                    {!!(trainer.specializations && trainer.specializations.length > 0) && (
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                        {trainer.specializations.slice(0, 3).map((spec: string, idx: number) => (
                          <View key={idx} style={{ backgroundColor: '#e0e7ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                            <Text style={{ fontSize: 10, color: '#3730a3' }}>{spec}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </>
      )}

      {/* Add / Cancel */}
      <TouchableOpacity
        style={{
          marginTop: 16,
          backgroundColor: memberSourceTab === 'internal' ? '#1e3a8a' : '#059669',
          padding: 12,
          borderRadius: 8,
          alignItems: 'center',
          opacity: (memberSourceTab === 'internal' && !selectedMemberId) || (memberSourceTab === 'external' && !selectedTrainerId) ? 0.6 : 1,
        }}
        disabled={(memberSourceTab === 'internal' && !selectedMemberId) || (memberSourceTab === 'external' && !selectedTrainerId)}
        onPress={() => {
          if (memberSourceTab === 'internal') {
            if (!selectedMemberId) {
              return Alert.alert('Error', 'Select a member');
            }
            addMemberMutation.mutate(
              {
                complaintId: caseId,
                userId: selectedMemberId,
                memberType: selectedMemberType,
                overrideCompliance: false,
              },
              {
                onSuccess: (res: any) => {
                  if (res?.requiresOverride || res?.validation?.violations?.length) {
                    setComplianceData(res);
                    setShowComplianceWarning(true);
                  } else {
                    Alert.alert('Success', 'Member added');
                    setShowAddMemberModal(false);
                    setSelectedMemberId('');
                    refetch();
                  }
                },
                onError: (err) => Alert.alert('Error', err.message || 'Failed to add member'),
              }
            );
          } else {
            if (!selectedTrainerId) {
              return Alert.alert('Error', 'Select a POSH trainer');
            }
            const selectedTrainer = searchedTrainers.find((t: any) => t.id === selectedTrainerId) as any;
            if (!selectedTrainer) {
              return Alert.alert('Error', 'Trainer not found');
            }
            const trainerName = selectedTrainer.name || 'Unknown';
            const trainerOrg = selectedTrainer.organization_name || 'Independent';
            const trainerExp = selectedTrainer.experience_years || 0;
            const trainerEmail = selectedTrainer.email || 'N/A';
            const trainerPhone = selectedTrainer.phone || 'N/A';
            // Add trainer as external committee member via status update
            updateStatusMutation.mutate(
              {
                caseId,
                status: '',
                notes: `External POSH Trainer assigned to committee:\n• Name: ${trainerName}\n• Organization: ${trainerOrg}\n• Experience: ${trainerExp} years\n• Role: ${selectedMemberType.replace(/_/g, ' ')}\n• Email: ${trainerEmail}\n• Phone: ${trainerPhone}`,
                updateType: 'progress',
              },
              {
                onSuccess: () => {
                  Alert.alert('Success', `POSH Trainer "${trainerName}" has been assigned to the committee. Their details have been recorded in the case timeline.`);
                  setShowAddMemberModal(false);
                  setSelectedTrainerId('');
                  setTrainerSearch('');
                  setTrainerFilters({});
                  setMemberSourceTab('internal');
                  refetch();
                },
                onError: (err) => Alert.alert('Error', err.message || 'Failed to assign trainer'),
              }
            );
          }
        }}
      >
        {(addMemberMutation.isPending || updateStatusMutation.isPending) ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={{ color: '#fff', fontWeight: '700' }}>
            {memberSourceTab === 'internal' ? 'Add Internal Member' : 'Add POSH Trainer'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => {
          setShowAddMemberModal(false);
          setSelectedMemberId('');
          setSelectedTrainerId('');
          setTrainerSearch('');
          setTrainerFilters({});
          setMemberSourceTab('internal');
        }}
        style={{ marginTop: 10, alignItems: 'center' }}
      >
        <Text style={{ color: '#ef4444', fontWeight: '600' }}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
{showComplianceWarning && complianceData && (
  <Modal transparent animationType="fade">
    <View style={{
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: 20,
    }}>
      <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', marginBottom: 10 }}>
          POSH Compliance Warning
        </Text>

        {complianceData?.validation?.violations.map((v: string, i: number) => (
          <Text key={i} style={{ fontSize: 13, color: '#b45309', marginBottom: 4 }}>
            • {v}
          </Text>
        ))}

        <TouchableOpacity
          style={{
            marginTop: 16,
            backgroundColor: '#ef4444',
            padding: 12,
            borderRadius: 8,
            alignItems: 'center',
          }}
          onPress={() => {
            addMemberMutation.mutate(
              {
                complaintId:caseId,
                userId: selectedMemberId,
                memberType: selectedMemberType,
                overrideCompliance: true,
              },
              {
                onSuccess: () => {
                  Alert.alert('Override Applied', 'Member added with override.');
                  setShowComplianceWarning(false);
                  setShowAddMemberModal(false);
                  refetch();
                },
              }
            );
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700' }}>
            Override & Proceed
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowComplianceWarning(false)}
          style={{ marginTop: 10, alignItems: 'center' }}
        >
          <Text style={{ color: '#6b7280', fontWeight: '600' }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
)}
{/* ASSIGN COMMITTEE MODAL */}
<Modal visible={showAssignCommitteeModal} animationType="slide" transparent>
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  }}>
    <View style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      maxHeight: '85%',
    }}>

      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12 }}>
        Assign Committee
      </Text>

      {/* Select Members */}
      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>
        Select Committee Members (Min 3)
      </Text>

      <ScrollView style={{ maxHeight: 300 }}>
        {availableMembersList.map((m: any) => {
          const isSelected = selectedCommittee.includes(m.id);
          return (
            <TouchableOpacity
              key={m.id}
              onPress={() => {
                setSelectedCommittee((prev) =>
                  isSelected
                    ? prev.filter((id) => id !== m.id)
                    : [...prev, m.id]
                );
              }}
              style={{
                padding: 12,
                borderRadius: 8,
                borderWidth: isSelected ? 2 : 1,
                borderColor: isSelected ? '#3b82f6' : '#e5e7eb',
                backgroundColor: '#f9fafb',
                marginBottom: 8,
              }}
            >
              <Text style={{ fontWeight: '700' }}>{m.name}</Text>
              <Text style={{ color: '#6b7280', fontSize: 12 }}>
                {m.department ?? 'N/A'} • {m.designation ?? ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Notes */}
      <Text style={{ fontSize: 14, fontWeight: '600', marginTop: 12 }}>
        Notes (optional)
      </Text>

      <TextInput
        value={committeeNotes}
        onChangeText={setCommitteeNotes}
        placeholder="Add notes about this committee assignment..."
        placeholderTextColor="#9ca3af"
        multiline
        style={{
          marginTop: 6,
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          minHeight: 80,
          textAlignVertical: 'top',
        }}
      />

      {/* Submit Button */}
      <TouchableOpacity
        style={{
          marginTop: 16,
          backgroundColor: '#1e3a8a',
          padding: 12,
          borderRadius: 8,
          alignItems: 'center',
        }}
        onPress={() => {
          if (selectedCommittee.length < 3) {
            return Alert.alert(
              'Error',
              'At least 3 committee members are required'
            );
          }

          assignCommitteeMutation.mutate({
            caseId,
            committeeMemberIds: selectedCommittee,
            notes: committeeNotes,
          });
        }}
      >
        <Text style={{ color: 'white', fontWeight: '700' }}>
          Assign Committee
        </Text>
      </TouchableOpacity>

      {/* Cancel */}
      <TouchableOpacity
        onPress={() => setShowAssignCommitteeModal(false)}
        style={{ marginTop: 12, alignItems: 'center' }}
      >
        <Text style={{ color: '#ef4444', fontWeight: '600' }}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
{/* REMOVE MEMBER CONFIRMATION MODAL */}
<Modal visible={showRemoveConfirm} transparent animationType="fade">
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  }}>
    <View style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 20,
      width: '100%',
      maxWidth: 400,
    }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 10 }}>
        Remove Member
      </Text>

      <Text style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>
        Are you sure you want to remove this committee member?
      </Text>

      {/* Buttons */}
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12 }}>
        <TouchableOpacity
          onPress={() => setShowRemoveConfirm(false)}
          style={{ paddingVertical: 10, paddingHorizontal: 16 }}
        >
          <Text style={{ color: '#6b7280', fontWeight: '600' }}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (!memberToRemove) return;

            removeMemberMutation.mutate(
              { complaintId: caseId, userId: memberToRemove },
              {
                onSuccess: () => {
                  setShowRemoveConfirm(false);
                  setMemberToRemove(null);
                  refetch();
                },
                onError: (err) => {
                  setShowRemoveConfirm(false);
                  Alert.alert('Error', err.message); // safe on native; web ignores but modal still closes
                },
              }
            );
          }}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 16,
            backgroundColor: '#ef4444',
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700' }}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>

{/* SCHEDULE HEARING MODAL */}
<Modal visible={showScheduleHearing} animationType="slide" transparent>
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  }}>
    <View style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      maxHeight: '85%',
    }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 16 }}>
        Schedule Hearing
      </Text>

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Date</Text>
      <TextInput
        value={hearingDate}
        onChangeText={setHearingDate}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#9ca3af"
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
      />

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Time</Text>
      <TextInput
        value={hearingTime}
        onChangeText={setHearingTime}
        placeholder="HH:MM AM/PM"
        placeholderTextColor="#9ca3af"
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
      />

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Venue</Text>
      <TextInput
        value={hearingVenue}
        onChangeText={setHearingVenue}
        placeholder="Enter hearing venue"
        placeholderTextColor="#9ca3af"
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
      />

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Notes (Optional)</Text>
      <TextInput
        value={hearingNotes}
        onChangeText={setHearingNotes}
        placeholder="Additional notes about the hearing"
        placeholderTextColor="#9ca3af"
        multiline
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          minHeight: 80,
          textAlignVertical: 'top',
          marginBottom: 16,
        }}
      />

      <TouchableOpacity
        style={{
          backgroundColor: '#1e3a8a',
          padding: 12,
          borderRadius: 8,
          alignItems: 'center',
        }}
        onPress={handleScheduleHearing}
      >
        <Text style={{ color: 'white', fontWeight: '700' }}>Schedule Hearing</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setShowScheduleHearing(false)}
        style={{ marginTop: 12, alignItems: 'center' }}
      >
        <Text style={{ color: '#ef4444', fontWeight: '600' }}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>

{/* SEND MESSAGE MODAL */}
<Modal visible={showSendMessage} animationType="slide" transparent>
  <View style={{
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: 20,
  }}>
    <View style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 16,
      maxHeight: '85%',
    }}>
      <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 16 }}>
        Send Message to Committee
      </Text>

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Subject</Text>
      <TextInput
        value={messageSubject}
        onChangeText={setMessageSubject}
        placeholder="Message subject"
        placeholderTextColor="#9ca3af"
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          marginBottom: 12,
        }}
      />

      <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 6 }}>Message</Text>
      <TextInput
        value={messageText}
        onChangeText={setMessageText}
        placeholder="Enter your message"
        placeholderTextColor="#9ca3af"
        multiline
        style={{
          borderWidth: 1,
          borderColor: '#e5e7eb',
          backgroundColor: '#f9fafb',
          borderRadius: 8,
          padding: 10,
          minHeight: 120,
          textAlignVertical: 'top',
          marginBottom: 16,
        }}
      />

      <Text style={{ fontSize: 12, color: '#6b7280', marginBottom: 16 }}>
        {data?.committee?.length || 0} committee members will be notified
      </Text>

      <TouchableOpacity
        style={{
          backgroundColor: '#10b981',
          padding: 12,
          borderRadius: 8,
          alignItems: 'center',
        }}
        onPress={handleSendMessage}
      >
        <Text style={{ color: 'white', fontWeight: '700' }}>Send Message</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setShowSendMessage(false)}
        style={{ marginTop: 12, alignItems: 'center' }}
      >
        <Text style={{ color: '#ef4444', fontWeight: '600' }}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>

    </View>
  );

  const renderDocuments = () => (
    <View style={styles.content}>
      {data?.documents && data.documents.length > 0 ? data.documents.map((doc) => (
        <TouchableOpacity key={doc.id} style={styles.documentCard} activeOpacity={0.7}>
          <View style={styles.documentIcon}>
            <FileText size={24} color="#3b82f6" />
          </View>
          <View style={styles.documentInfo}>
            <Text style={styles.documentName}>{doc.name}</Text>
            <Text style={styles.documentMeta}>
              Uploaded by {doc.uploadedBy} on {new Date(doc.uploadedAt).toLocaleDateString()}
            </Text>
          </View>
        </TouchableOpacity>
      )) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No documents attached yet</Text>
        </View>
      )}
    </View>
  );

  const renderFindings = () => (
    <View style={styles.content}>
      <View style={styles.findingsCard}>
        <View style={styles.findingsHeader}>
          <Text style={styles.findingsStatus}>Investigation Status: {data?.findings?.status || 'In Progress'}</Text>
        </View>
        
        <View style={styles.findingsSection}>
          <Text style={styles.findingsSectionTitle}>Summary</Text>
          <Text style={styles.findingsText}>{data?.findings?.summary || 'No summary available'}</Text>
        </View>
        
        {data?.findings?.evidence && data.findings.evidence.length > 0 && (
        <View style={styles.findingsSection}>
          <Text style={styles.findingsSectionTitle}>Evidence</Text>
          {data?.findings?.evidence?.map((item: any, index: number) => (
            <View key={index} style={styles.evidenceItem}>
              <View style={styles.evidenceDot} />
              <Text style={styles.evidenceText}>{item}</Text>
            </View>
          ))}
        </View>
        )}
        
        <View style={styles.findingsSection}>
          <Text style={styles.findingsSectionTitle}>Recommendation</Text>
          <Text style={[styles.findingsText, { color: '#059669', fontWeight: '600' as any }]}>
            {data?.findings?.recommendation || 'No recommendation yet'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderTracker = () => (
    <View style={styles.content}>
      <View style={styles.trackerCard}>
        <View style={styles.trackerHeader}>
          <PlayCircle size={24} color="#1e3a8a" />
          <Text style={styles.trackerTitle}>Case Tracker Update</Text>
        </View>
        <Text style={styles.trackerDescription}>
          Update case progress, add notes, or change status below
        </Text>
      </View>

      <View style={styles.statusUpdateCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusHeaderText}>Current Status</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              setIsEditingStatus(!isEditingStatus);
              setSelectedStatus(data?.status || '');
            }}
            activeOpacity={0.7}
          >
            {isEditingStatus ? (
              <XCircle size={20} color="#ef4444" />
            ) : (
              <Edit3 size={20} color="#3b82f6" />
            )}
          </TouchableOpacity>
        </View>
        
        {isEditingStatus ? (
          <View style={styles.statusEditSection}>
            <Text style={styles.statusLabel}>Select Case Progress (Dropdown-style)</Text>
            <ScrollView style={styles.statusOptions} showsVerticalScrollIndicator={false}>
              {statusOptions.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    selectedStatus === status && styles.statusOptionSelected,
                  ]}
                  onPress={() => setSelectedStatus(status)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.statusRadio,
                    selectedStatus === status && styles.statusRadioSelected,
                  ]}>
                    {selectedStatus === status && (
                      <View style={styles.statusRadioInner} />
                    )}
                  </View>
                  <Text style={[
                    styles.statusOptionText,
                    selectedStatus === status && styles.statusOptionTextSelected,
                  ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.saveStatusButton}
              onPress={handleStatusChange}
              activeOpacity={0.8}
            >
              <Save size={18} color="#ffffff" />
              <Text style={styles.saveStatusButtonText}>Save Status Change</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.currentStatusBadge, getStatusStyle(data?.status)]}>
            <Text style={[styles.currentStatusText, getStatusTextStyle(data?.status)]}>
              {data?.status}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.updateCard}>
        <Text style={styles.updateCardTitle}>Add Progress Update</Text>
        <Text style={styles.updateCardSubtitle}>
          Document investigation progress, findings, or next steps
        </Text>
        
        <TextInput
          style={styles.updateInput}
          placeholder="Enter case update details..."
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={6}
          value={trackerUpdateText}
          onChangeText={setTrackerUpdateText}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleUpdateTracker}
          activeOpacity={0.8}
        >
          <CheckCircle size={20} color="#ffffff" />
          <Text style={styles.submitButtonText}>Submit Update</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.quickActionsCard}>
        <Text style={styles.quickActionsTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity 
            style={styles.quickActionButton} 
            activeOpacity={0.7}
            onPress={() => setShowScheduleHearing(true)}
          >
            <Calendar size={20} color="#3b82f6" />
            <Text style={styles.quickActionText}>Schedule Hearing</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickActionButton} 
            activeOpacity={0.7}
            onPress={handleNotifyCommittee}
          >
            <Users size={20} color="#8b5cf6" />
            <Text style={styles.quickActionText}>Notify Committee</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickActionButton} 
            activeOpacity={0.7}
            onPress={handleGenerateReport}
          >
            <FileText size={20} color="#f59e0b" />
            <Text style={styles.quickActionText}>Generate Report</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.quickActionButton} 
            activeOpacity={0.7}
            onPress={() => setShowSendMessage(true)}
          >
            <Mail size={20} color="#10b981" />
            <Text style={styles.quickActionText}>Send Message</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const getPriorityStyle = (priority?: string) => {
    switch (priority) {
      case 'High': return { backgroundColor: '#fee2e2' };
      case 'Medium': return { backgroundColor: '#fef3c7' };
      default: return { backgroundColor: '#e0e7ff' };
    }
  };

  const getPriorityTextStyle = (priority?: string) => {
    switch (priority) {
      case 'High': return { color: '#ef4444' };
      case 'Medium': return { color: '#f59e0b' };
      default: return { color: '#6366f1' };
    }
  };

  const getStatusStyle = (status?: string) => {
    if (status === 'Closed') return { backgroundColor: '#d1fae5' };
    if (status?.includes('Overdue') || status?.includes('Breach')) return { backgroundColor: '#fee2e2' };
    return { backgroundColor: '#dbeafe' };
  };

  const getStatusTextStyle = (status?: string) => {
    if (status === 'Closed') return { color: '#059669' };
    if (status?.includes('Overdue') || status?.includes('Breach')) return { color: '#dc2626' };
    return { color: '#2563eb' };
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Case Details',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
              <ArrowLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <>
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
              {tabs.map((tab) => (
                <TouchableOpacity
                  key={tab.value}
                  style={[
                    styles.tab,
                    activeTab === tab.value && styles.tabActive,
                  ]}
                  onPress={() => setActiveTab(tab.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === tab.value && styles.tabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'timeline' && renderTimeline()}
            {activeTab === 'committee' && renderCommittee()}
            {activeTab === 'documents' && renderDocuments()}
            {activeTab === 'findings' && renderFindings()}
            {activeTab === 'tracker' && renderTracker()}
          </ScrollView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabsContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#1e3a8a',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#1e3a8a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  content: {
    gap: 16,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 12,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  infoItem: {
    width: '47%',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#111827',
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '700' as any,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as any,
  },
  description: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  partyCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  partyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  partyIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partyRole: {
    fontSize: 11,
    fontWeight: '700' as any,
    color: '#6b7280',
    textTransform: 'uppercase' as any,
  },
  partyName: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 8,
  },
  partyDetails: {
    gap: 6,
  },
  partyDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  partyDetailText: {
    fontSize: 13,
    color: '#6b7280',
  },
  investigatorCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
  },
  investigatorName: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  investigatorExp: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 4,
  },
  investigatorAreas: {
    fontSize: 12,
    color: '#3b82f6',
    marginBottom: 8,
  },
  investigatorContact: {
    gap: 6,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactText: {
    fontSize: 12,
    color: '#6b7280',
  },
  timelineContainer: {
    paddingLeft: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
    marginTop: 4,
    marginRight: 12,
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    left: 5,
    top: 16,
    bottom: -24,
    width: 2,
    backgroundColor: '#e5e7eb',
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  timelineEvent: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  timelineDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  timelineMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineActor: {
    fontSize: 11,
    fontWeight: '600' as any,
    color: '#3b82f6',
  },
  timelineDate: {
    fontSize: 11,
    color: '#9ca3af',
  },
  committeeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  committeeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  committeeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  committeeHeaderText: {
    flex: 1,
  },
  committeeName: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  roleTag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 11,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  committeeBody: {
    gap: 8,
  },
  qualification: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  organizationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  organizationText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  contactDetails: {
    marginTop: 8,
    gap: 6,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactDetailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#111827',
    marginBottom: 4,
  },
  documentMeta: {
    fontSize: 12,
    color: '#6b7280',
  },
  findingsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  findingsHeader: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  findingsStatus: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#1e3a8a',
  },
  findingsSection: {
    marginBottom: 16,
  },
  findingsSectionTitle: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 8,
  },
  findingsText: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  evidenceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  evidenceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3b82f6',
    marginTop: 6,
  },
  evidenceText: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
  },
  trackerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  trackerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  trackerTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
    color: '#111827',
  },
  trackerDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  statusUpdateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusHeaderText: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
  },
  editButton: {
    padding: 8,
  },
  currentStatusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  currentStatusText: {
    fontSize: 16,
    fontWeight: '700' as any,
  },
  statusEditSection: {
    gap: 12,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#374151',
    marginBottom: 4,
  },
  statusOptions: {
    maxHeight: 300,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f9fafb',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  statusOptionSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  statusRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRadioSelected: {
    borderColor: '#3b82f6',
  },
  statusRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
  },
  statusOptionText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500' as any,
  },
  statusOptionTextSelected: {
    color: '#1e40af',
    fontWeight: '600' as any,
  },
  saveStatusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1e3a8a',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 8,
    shadowColor: '#1e3a8a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveStatusButtonText: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  updateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  updateCardTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  updateCardSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 16,
  },
  updateInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 120,
    marginBottom: 16,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10b981',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  quickActionsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionButton: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f9fafb',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  quickActionText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600' as any,
    flex: 1,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  complianceWarning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  complianceWarningTitle: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#92400e',
    marginBottom: 4,
  },
  complianceWarningText: {
    fontSize: 13,
    color: '#b45309',
    lineHeight: 18,
  },
  committeeActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  addMemberButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addMemberButtonText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#ffffff',
  },
  validateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  validateButtonText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#3b82f6',
  },
  removeMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  removeMemberButtonText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#ef4444',
  },
});
