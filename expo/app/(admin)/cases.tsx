import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  Search, 
  Filter, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  ChevronRight,
  User,
  Calendar
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type StatusFilter = 'submitted' |'pending'| 'acknowledged' | 'under_inquiry' | 'inquiry_completed' | 'resolved' | 'closed' | undefined;
type PriorityFilter = 'low' | 'medium' | 'high' | 'critical' | undefined;
type SLAFilter = 'within_sla' | 'approaching_deadline' | 'overdue' | undefined;

export default function CaseManagement() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(undefined);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>(undefined);
  const [slaFilter, setSLAFilter] = useState<SLAFilter>(undefined);
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = trpc.admin.cases.listAll.useQuery({
    status: statusFilter,
    priority: priorityFilter,
    category: 'all',
    search: searchText,
    page: 1,
    limit: 50,
  });

  const handleCaseClick = (caseId: string, caseType: string) => {
    router.push(`/(admin)/case-detail?caseId=${caseId}&caseType=${caseType}` as any);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#dc2626';
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#3b82f6';
      default: return '#6b7280';
    }
  };
  //'pending','acknowledged','conciliation_requested','under_investigation','investigation_completed','action_recommended','action_taken','closed','dismissed','withdrawn','resolved'
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'closed': return '#10b981';
      case 'resolved': return '#059669';
      case 'inquiry_completed': return '#10b981';
      case 'under_inquiry': return '#f59e0b';
      case 'under_investigation': return '#f59e0b';
      case 'acknowledged': return '#3b82f6';
      case 'submitted': return '#6366f1';
      default: return '#6b7280';
    }
  };

  const getSLAStatusColor = (slaStatus: string) => {
    switch (slaStatus) {
      case 'overdue': return '#dc2626';
      case 'approaching_deadline': return '#f59e0b';
      case 'within_sla': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getSLAIcon = (slaStatus: string) => {
    switch (slaStatus) {
      case 'overdue': return AlertTriangle;
      case 'approaching_deadline': return Clock;
      case 'within_sla': return CheckCircle;
      default: return Clock;
    }
  };

  const clearFilters = () => {
    setStatusFilter(undefined);
    setPriorityFilter(undefined);
    setSLAFilter(undefined);
    setSearchText('');
  };

  const statusOptions: { label: string; value: StatusFilter }[] = [
    { label: 'All', value: undefined },
    { label: 'Submitted', value: 'submitted' },
    { label: 'Pending', value: 'pending' },
    { label: 'Acknowledged', value: 'acknowledged' },
    { label: 'Under Investigation', value: 'under_inquiry' },
    { label: 'Completed', value: 'inquiry_completed' },
    { label: 'Closed', value: 'closed' },
  ];

  const priorityOptions: { label: string; value: PriorityFilter }[] = [
    { label: 'All', value: undefined },
    { label: 'Critical', value: 'critical' },
    { label: 'High', value: 'high' },
    { label: 'Medium', value: 'medium' },
    { label: 'Low', value: 'low' },
  ];

  const slaOptions: { label: string; value: SLAFilter }[] = [
    { label: 'All', value: undefined },
    { label: 'Within SLA', value: 'within_sla' },
    { label: 'Approaching Deadline', value: 'approaching_deadline' },
    { label: 'Overdue', value: 'overdue' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Case Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/admin-dashboard' as any)} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by case ID, category, or name..."
            placeholderTextColor="#9ca3af"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
          activeOpacity={0.7}
        >
          <Filter size={20} color={showFilters ? '#ffffff' : '#6b7280'} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Status</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterOptions}>
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.filterChip,
                    statusFilter === option.value && styles.filterChipActive,
                  ]}
                  onPress={() => setStatusFilter(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      statusFilter === option.value && styles.filterChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Priority</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterOptions}>
              {priorityOptions.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.filterChip,
                    priorityFilter === option.value && styles.filterChipActive,
                  ]}
                  onPress={() => setPriorityFilter(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      priorityFilter === option.value && styles.filterChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>SLA Status</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterOptions}>
              {slaOptions.map((option) => (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.filterChip,
                    slaFilter === option.value && styles.filterChipActive,
                  ]}
                  onPress={() => setSLAFilter(option.value)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      slaFilter === option.value && styles.filterChipTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters} activeOpacity={0.7}>
            <Text style={styles.clearFiltersText}>Clear All Filters</Text>
          </TouchableOpacity>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <>
          <View style={styles.summaryBar}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{data?.summary.total || 0}</Text>
              <Text style={styles.summaryLabel}>Total</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: '#3b82f6' }]}>{data?.summary.submitted || 0}</Text>
              <Text style={styles.summaryLabel}>New</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: '#f59e0b' }]}>{data?.summary.underInvestigation || 0}</Text>
              <Text style={styles.summaryLabel}>Active</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: '#ef4444' }]}>{data?.summary.overdue || 0}</Text>
              <Text style={styles.summaryLabel}>Overdue</Text>
            </View>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {data?.cases.map((case_) => {
              const SLAIconComponent = getSLAIcon(case_.slaStatus);
              return (
                <TouchableOpacity
                  key={case_.id}
                  style={[
                    styles.caseCard,
                    case_.slaStatus === 'overdue' && styles.caseCardOverdue,
                  ]}
                  onPress={() => handleCaseClick(case_.id,case_.case_type)}
                  activeOpacity={0.7}
                >
                  <View style={styles.caseHeader}>
                    <View style={styles.caseHeaderLeft}>
                      <Text style={styles.caseId}>{case_.complaintId}</Text>
                      <View
                        style={[
                          styles.priorityDot,
                          { backgroundColor: getPriorityColor(case_.priority) },
                        ]}
                      />
                    </View>
                    <View style={styles.slaIndicator}>
                      <SLAIconComponent
                        size={16}
                        color={getSLAStatusColor(case_.slaStatus)}
                      />
                      {case_.hoursRemaining !== 0 && (
                        <Text
                          style={[
                            styles.slaText,
                            { color: getSLAStatusColor(case_.slaStatus) },
                          ]}
                        >
                          {Math.abs(case_.hoursRemaining)}h
                        </Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.caseBody}>
                    <Text style={styles.caseCategory}>{case_.title}</Text>
                  </View>
                  <View style={styles.caseBody}>
                    <Text style={styles.caseCategory}>{case_.category}</Text>
                    {case_.subCategory && (
                      <Text style={styles.caseSubCategory}> • {case_.subCategory}</Text>
                    )}
                  </View>

                  <View style={styles.caseInfo}>
                    <View style={styles.infoRow}>
                      <User size={14} color="#6b7280" />
                      <Text style={styles.infoText}>
                        {case_.submittedBy.isAnonymous ? 'Anonymous' : case_.submittedBy.name}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Calendar size={14} color="#6b7280" />
                      <Text style={styles.infoText}>
                        {new Date(case_.submittedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.caseFooter}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: `${getStatusColor(case_.status)}15` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusColor(case_.status) },
                        ]}
                      >
                        {case_.status.replace(/_/g, ' ').toUpperCase()}
                      </Text>
                    </View>

                    {case_.assignedTo && (
                      <View style={styles.assignedTo}>
                        <Text style={styles.assignedToText}>→ {case_.assignedTo.name}</Text>
                      </View>
                    )}

                    <ChevronRight size={18} color="#9ca3af" style={{ marginLeft: 'auto' }} />
                  </View>

                  {case_.tags && case_.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                      {case_.tags.map((tag, index) => (
                        <View key={index} style={styles.tag}>
                          <Text style={styles.tagText}>{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {data?.cases.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No cases found</Text>
                <Text style={styles.emptyStateSubtext}>
                  Try adjusting your filters or search criteria
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 10,
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  filtersPanel: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 16,
  },
  filterSection: {
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#374151',
  },
  filterOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  clearFiltersButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  clearFiltersText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#ef4444',
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  caseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  caseCardOverdue: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  caseHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caseId: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#1e3a8a',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  slaIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slaText: {
    fontSize: 12,
    fontWeight: '600' as any,
  },
  caseBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  caseCategory: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
  },
  caseSubCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  caseInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  caseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700' as any,
  },
  assignedTo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignedToText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
