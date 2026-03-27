import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { trpc } from '@/lib/trpc';
import { TrendingUp } from 'lucide-react-native';

const { width } = Dimensions.get('window');

type TimeFilter = '7d' | '30d' | '90d' | 'all';

export default function LegalDashboardScreen() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const { data, isLoading } = trpc.admin.dashboard.legal.useQuery();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Legal & Compliance Dashboard' }} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </View>
    );
  }

  const metrics = data?.metrics;
  const riskByCategory = data?.riskByCategory || [];
  const regulatoryDeadlines = data?.regulatoryDeadlines || [];
  const legalCases = data?.legalCases || [];

  const riskColors: Record<string, string> = {
    'POSH': '#EF4444',
    'Financial Fraud': '#F59E0B',
    'Anti-Corruption': '#10B981',
    'Data Privacy': '#3B82F6',
    'Code of Conduct': '#8B5CF6',
  };

  const deadlineColors: Record<string, string> = {
    'This Week': '#EF4444',
    'Next Week': '#F59E0B',
    'This Month': '#3B82F6',
    'Next Month': '#10B981',
  };

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: '7D', value: '7d' },
    { label: '30D', value: '30d' },
    { label: '90D', value: '90d' },
    { label: 'All', value: 'all' },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Legal & Compliance Dashboard' }} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>Legal & Compliance Dashboard</Text>
              <Text style={styles.headerSubtitle}>Regulatory compliance and legal risk management</Text>
            </View>
            <View style={styles.timeFilterChips}>
              {timeFilters.map((filter) => (
                <TouchableOpacity
                  key={filter.value}
                  style={[
                    styles.filterChip,
                    timeFilter === filter.value && styles.filterChipActive,
                  ]}
                  onPress={() => setTimeFilter(filter.value)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      timeFilter === filter.value && styles.filterChipTextActive,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.legalReviewRequired || 0}</Text>
            <Text style={styles.metricLabel}>Legal Review Required</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangeNegative]}>
                +{metrics?.legalReviewThisWeek || 0} this week
              </Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.documentation || 0}%</Text>
            <Text style={styles.metricLabel}>Documentation</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>+3% this month</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.reportsDue || 0}</Text>
            <Text style={styles.metricLabel}>Reports Due</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>All on track</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>₹{((metrics?.potentialExposure || 0) / 1000).toFixed(0)}K</Text>
            <Text style={styles.metricLabel}>Potential Exposure</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>-100K this Q</Text>
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Risk by Category</Text>
            <View style={styles.barChartContainer}>
              {riskByCategory.map((risk: { category: string; count: number }) => (
                <View key={risk.category} style={styles.barItem}>
                  <View style={styles.barRow}>
                    <Text style={styles.barLabel}>{risk.category}</Text>
                    <Text style={styles.barValue}>{risk.count}</Text>
                  </View>
                  <View style={styles.barBackground}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${(risk.count / 5) * 100}%`, backgroundColor: riskColors[risk.category] || '#6B7280' },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.legendRow}>
              <Text style={styles.legendNote}>Risk (1-5 scale)</Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Regulatory Deadlines</Text>
            <View style={styles.barChartContainer}>
              {regulatoryDeadlines.map((deadline: { period: string; count: number }) => (
                <View key={deadline.period} style={styles.barItem}>
                  <View style={styles.barRow}>
                    <Text style={styles.barLabel}>{deadline.period}</Text>
                    <Text style={styles.barValue}>{deadline.count}</Text>
                  </View>
                  <View style={styles.barBackground}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${(deadline.count / 5) * 100}%`, backgroundColor: deadlineColors[deadline.period] || '#6B7280' },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.legendText}>Upcoming</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>Cases Requiring Legal Intervention</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Case ID</Text>
              <Text style={[styles.tableHeaderText, { flex: 1.2 }]}>Legal Issue</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Impact</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Counsel</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Priority</Text>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Action</Text>
            </View>
            {legalCases.map((caseItem: { caseId: string; legalIssue: string; impact: string; counsel: string; priority: string; action: string }, index: number) => (
              <TouchableOpacity key={`${caseItem.caseId}-${index}`} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 1, color: '#3B82F6' }]}>{caseItem.caseId}</Text>
                <Text style={[styles.tableCell, { flex: 1.2 }]}>{caseItem.legalIssue}</Text>
                <View style={[styles.tableCell, { flex: 0.8 }]}>
                  <View style={[styles.impactBadge, getImpactColor(caseItem.impact)]}>
                    <Text style={styles.impactText}>{caseItem.impact}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{caseItem.counsel}</Text>
                <View style={[styles.tableCell, { flex: 0.8 }]}>
                  <View style={[styles.priorityBadge, getPriorityColor(caseItem.priority)]}>
                    <Text style={styles.priorityText}>{caseItem.priority}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 1 }]}>{caseItem.action}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const getImpactColor = (impact: string) => {
  switch (impact.toLowerCase()) {
    case 'high':
      return { backgroundColor: '#FEE2E2', borderColor: '#EF4444' };
    case 'medium':
      return { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' };
    default:
      return { backgroundColor: '#E5E7EB', borderColor: '#9CA3AF' };
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high':
      return { backgroundColor: '#FEE2E2' };
    case 'medium':
      return { backgroundColor: '#FEF3C7' };
    default:
      return { backgroundColor: '#E5E7EB' };
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: width > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: width > 768 ? 'center' : 'flex-start',
    gap: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeFilterChips: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
    marginBottom: 24,
  },
  metricCard: {
    width: width > 1200 ? '23%' : width > 768 ? '48%' : '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricChangeText: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  metricChangePositive: {
    color: '#10B981',
  },
  metricChangeNegative: {
    color: '#EF4444',
  },
  row: {
    flexDirection: width > 768 ? 'row' : 'column',
    gap: 16,
    marginBottom: 24,
  },
  chartCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 16,
  },
  barChartContainer: {
    gap: 16,
    marginBottom: 16,
  },
  barItem: {
    gap: 8,
  },
  barRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500' as const,
  },
  barValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  barBackground: {
    height: 24,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#374151',
  },
  legendNote: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic' as const,
  },
  tableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 16,
  },
  table: {
    width: '100%',
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 12,
    marginBottom: 8,
  },
  tableHeaderText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6B7280',
    textTransform: 'uppercase' as const,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tableCell: {
    fontSize: 14,
    color: '#374151',
    justifyContent: 'center',
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  impactText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#111827',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
});
