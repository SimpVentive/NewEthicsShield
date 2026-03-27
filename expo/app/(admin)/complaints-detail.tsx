import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Filter, Download, ChevronRight, Clock, MapPin, Building2, AlertCircle } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type FilterType = 'all' | 'active' | 'resolved' | 'overdue';
type TimeFilter = '7d' | '30d' | '90d' | '1y' | 'all';
type ViewMode = 'category' | 'age' | 'location' | 'closure' | 'cases';

export default function ComplaintsDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const filterParam = (params.filter as FilterType) || 'all';
  const viewParam = (params.view as ViewMode) || 'category';
  const categoryParam = params.category as string | undefined;
  
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const [viewMode, setViewMode] = useState<ViewMode>(viewParam);

  const { data, isLoading } = trpc.admin.dashboard.complaintsDetail.useQuery({
    filter: filterParam,
    timeFilter,
    category: categoryParam,
  });

  const getTitle = () => {
    switch (filterParam) {
      case 'all': return 'Total Complaints';
      case 'active': return 'Active Cases';
      case 'resolved': return 'Resolved Cases';
      case 'overdue': return 'Overdue Cases';
      default: return 'Complaints';
    }
  };

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: '7D', value: '7d' },
    { label: '30D', value: '30d' },
    { label: '90D', value: '90d' },
    { label: '1Y', value: '1y' },
    { label: 'All', value: 'all' },
  ];

  const viewModes = [
    { label: 'Category', value: 'category' as ViewMode },
    { label: 'Age', value: 'age' as ViewMode },
    { label: 'Location', value: 'location' as ViewMode },
    ...(filterParam === 'resolved' || filterParam === 'all' ? [{ label: 'Closure Time', value: 'closure' as ViewMode }] : []),
    { label: 'Cases', value: 'cases' as ViewMode },
  ];

  const handleCaseClick = (caseId: string) => {
    router.push(`/(admin)/case-detail?caseId=${caseId}` as any);
  };

  const renderBreakdown = () => {
    if (viewMode === 'cases') {
      return (
        <View style={styles.casesContainer}>
          {data?.cases.map((case_) => (
            <TouchableOpacity
              key={case_.id}
              style={styles.caseCard}
              onPress={() => handleCaseClick(case_.complaint_id)}
              activeOpacity={0.7}
            >
              <View style={styles.caseHeader}>
                <View style={styles.caseHeaderLeft}>
                  <Text style={styles.caseId}>{case_.complaint_id}</Text>
                  <View style={[styles.priorityBadge, getPriorityStyle(case_.severity)]}>
                    <Text style={[styles.priorityText, getPriorityTextStyle(case_.severity)]}>
                      {case_.severity}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={20} color="#9ca3af" />
              </View>
              
              <Text style={styles.caseTitle}>{case_.title}</Text>
              
              <View style={styles.caseMetaRow}>
                <View style={styles.caseMeta}>
                  <Building2 size={14} color="#6b7280" />
                  <Text style={styles.caseMetaText}>{case_.categories[0].name}</Text>
                </View>
                <View style={styles.caseMeta}>
                  <MapPin size={14} color="#6b7280" />
                  <Text style={styles.caseMetaText}>{case_.incident_location}</Text>
                </View>
              </View>
              
              <View style={styles.caseMetaRow}>
                <View style={styles.caseMeta}>
                  <Clock size={14} color="#6b7280" />
                  <Text style={styles.caseMetaText}>
                    {case_.daysOpen > 0 ? `${case_.daysOpen} days open` : `Closed in ${case_.daysToClose} days`}
                  </Text>
                </View>
                <View style={[styles.statusBadge, getStatusStyle(case_.status)]}>
                  <Text style={[styles.statusText, getStatusTextStyle(case_.status)]}>
                    {case_.status}
                  </Text>
                </View>
              </View>

              {filterParam === 'resolved' && case_.committee && (
                <View style={styles.committeeSection}>
                  <Text style={styles.committeeLabelSmall}>Committee:</Text>
                  <Text style={styles.committeeMembers}>{case_.committee.join(', ')}</Text>
                  {case_.action && (
                    <>
                      <Text style={[styles.committeeLabelSmall, { marginTop: 8 }]}>Action Taken:</Text>
                      <Text style={styles.actionText}>{case_.action}</Text>
                    </>
                  )}
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    const dataSource = 
      viewMode === 'category' ? data?.summary.byCategory :
      viewMode === 'age' ? data?.summary.byAge :
      viewMode === 'location' ? data?.summary.byLocation :
      data?.summary.byClosureTime;

    return (
      <View style={styles.breakdownContainer}>
        {dataSource?.map((item: any, index: number) => (
          <TouchableOpacity 
            key={index} 
            style={styles.breakdownCard}
            onPress={() => setViewMode('cases')}
            activeOpacity={0.7}
          >
            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownLabel}>
                {item.category || item.ageRange || item.location || item.timeRange}
              </Text>
              <Text style={styles.breakdownCount}>{item.count}</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${item.percentage}%` }]} />
            </View>
            <View style={styles.breakdownFooter}>
              <Text style={styles.breakdownPercentage}>{item.percentage}%</Text>
              <ChevronRight size={16} color="#9ca3af" />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'High': return { backgroundColor: '#fee2e2' };
      case 'Medium': return { backgroundColor: '#fef3c7' };
      default: return { backgroundColor: '#e0e7ff' };
    }
  };

  const getPriorityTextStyle = (priority: string) => {
    switch (priority) {
      case 'High': return { color: '#ef4444' };
      case 'Medium': return { color: '#f59e0b' };
      default: return { color: '#6366f1' };
    }
  };

  const getStatusStyle = (status: string) => {
    if (status === 'Closed') return { backgroundColor: '#d1fae5' };
    if (status.includes('Overdue') || status.includes('Breach')) return { backgroundColor: '#fee2e2' };
    return { backgroundColor: '#dbeafe' };
  };

  const getStatusTextStyle = (status: string) => {
    if (status === 'Closed') return { color: '#059669' };
    if (status.includes('Overdue') || status.includes('Breach')) return { color: '#dc2626' };
    return { color: '#2563eb' };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: getTitle(),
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

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.timeFilterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timeFilterButtons}>
            {timeFilters.map((filter) => (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.timeFilterButton,
                  timeFilter === filter.value && styles.timeFilterButtonActive,
                ]}
                onPress={() => setTimeFilter(filter.value)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.timeFilterButtonText,
                    timeFilter === filter.value && styles.timeFilterButtonTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1e3a8a" />
          </View>
        ) : (
          <>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{data?.summary.total}</Text>
                  <Text style={styles.summaryLabel}>Total Cases</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{data?.stats.avgClosureTime}d</Text>
                  <Text style={styles.summaryLabel}>Avg Closure</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{data?.stats.slaCompliance}%</Text>
                  <Text style={styles.summaryLabel}>SLA Compliance</Text>
                </View>
              </View>
            </View>

            <View style={styles.viewModeContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.viewModeButtons}>
                {viewModes.map((mode) => (
                  <TouchableOpacity
                    key={mode.value}
                    style={[
                      styles.viewModeButton,
                      viewMode === mode.value && styles.viewModeButtonActive,
                    ]}
                    onPress={() => setViewMode(mode.value)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.viewModeButtonText,
                        viewMode === mode.value && styles.viewModeButtonTextActive,
                      ]}
                    >
                      {mode.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {renderBreakdown()}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  timeFilterContainer: {
    marginBottom: 16,
  },
  timeFilterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  timeFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  timeFilterButtonActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  timeFilterButtonText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  timeFilterButtonTextActive: {
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#e5e7eb',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  viewModeContainer: {
    marginBottom: 16,
  },
  viewModeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  viewModeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  viewModeButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  viewModeButtonText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  viewModeButtonTextActive: {
    color: '#ffffff',
  },
  breakdownContainer: {
    gap: 12,
  },
  breakdownCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  breakdownLabel: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
  },
  breakdownCount: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#1e3a8a',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  breakdownPercentage: {
    fontSize: 12,
    color: '#6b7280',
    flex: 1,
  },
  breakdownFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  casesContainer: {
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
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  caseHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caseId: {
    fontSize: 13,
    fontWeight: '700' as any,
    color: '#1e3a8a',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700' as any,
  },
  caseTitle: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
    marginBottom: 12,
  },
  caseMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  caseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  caseMetaText: {
    fontSize: 12,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as any,
  },
  committeeSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  committeeLabelSmall: {
    fontSize: 11,
    fontWeight: '700' as any,
    color: '#6b7280',
    marginBottom: 4,
    textTransform: 'uppercase' as any,
  },
  committeeMembers: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 18,
  },
  actionText: {
    fontSize: 12,
    color: '#059669',
    lineHeight: 18,
    fontWeight: '500' as any,
  },
});
