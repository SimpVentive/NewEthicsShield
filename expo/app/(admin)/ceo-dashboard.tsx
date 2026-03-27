import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { trpc } from '@/lib/trpc';
import { TrendingUp, Calendar, Filter } from 'lucide-react-native';

const { width } = Dimensions.get('window');

type TimeFilter = '7d' | '30d' | '90d' | 'all';

export default function CEODashboardScreen() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const { data, isLoading } = trpc.admin.dashboard.ceo.useQuery({ timeFilter });

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Executive Overview' }} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </View>
    );
  }

  const metrics = data?.metrics;
  const departmentCases = data?.departmentCases || [];
  const caseTrends = data?.caseTrends || [];
  const priorityCases = data?.priorityCases || [];

  const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#6366F1', '#8B5CF6'];

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: '7D', value: '7d' },
    { label: '30D', value: '30d' },
    { label: '90D', value: '90d' },
    { label: 'All', value: 'all' },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Executive Overview' }} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>Executive Overview</Text>
              <Text style={styles.headerSubtitle}>Real-time compliance health across all business units</Text>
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
            <Text style={styles.metricValue}>{metrics?.openCases || 0}</Text>
            <Text style={styles.metricLabel}>Open Cases</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangeNegative]}>
                +{metrics?.openCasesThisWeek || 0} this week
              </Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.slaCompliance || 0}%</Text>
            <Text style={styles.metricLabel}>SLA Compliance</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                +{metrics?.slaComplianceChange || 0}% vs last month
              </Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.trainingCompletion || 0}%</Text>
            <Text style={styles.metricLabel}>Training Completion</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>+12% ytd</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>₹{((metrics?.complianceInvestment || 0) / 1000000).toFixed(1)}M</Text>
            <Text style={styles.metricLabel}>Compliance Investment</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                ROI: {metrics?.complianceROI || 0}%
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Cases by Department</Text>
            <View style={styles.donutChartContainer}>
              <View style={styles.donutChart}>
                {departmentCases.map((dept: { department: string; count: number }, index: number) => {
                  const total = departmentCases.reduce((sum: number, d: { count: number }) => sum + d.count, 0);
                  return (
                    <View key={dept.department} style={styles.legendItem}>
                      <View style={[styles.legendColor, { backgroundColor: colors[index % colors.length] }]} />
                      <Text style={styles.legendText}>{dept.department}</Text>
                      <Text style={styles.legendValue}>{dept.count}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Monthly Case Trends</Text>
            <View style={styles.lineChartContainer}>
              {caseTrends.map((trend: { month: string; filed: number; resolved: number }) => (
                <View key={trend.month} style={styles.trendItem}>
                  <Text style={styles.trendMonth}>{trend.month}</Text>
                  <View style={styles.trendBars}>
                    <View style={[styles.trendBar, styles.trendBarFiled, { height: trend.filed * 3 }]} />
                    <View style={[styles.trendBar, styles.trendBarResolved, { height: trend.resolved * 3 }]} />
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.legendText}>Filed</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#10B981' }]} />
                <Text style={styles.legendText}>Resolved</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>High Priority Cases Requiring Attention</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1.2 }]}>Case ID</Text>
              <Text style={[styles.tableHeaderText, { flex: 1.5 }]}>Type</Text>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Department</Text>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Status</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Days Open</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.7 }]}>Risk</Text>
            </View>
            {priorityCases.map((caseItem: { id: string; caseId: string; type: string; department: string; status: string; daysOpen: number; risk: string }) => (
              <TouchableOpacity key={caseItem.id} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 1.2, color: '#3B82F6' }]}>{caseItem.caseId}</Text>
                <Text style={[styles.tableCell, { flex: 1.5 }]}>{caseItem.type}</Text>
                <Text style={[styles.tableCell, { flex: 1, color: '#3B82F6' }]}>{caseItem.department}</Text>
                <View style={[styles.tableCell, { flex: 1 }]}>
                  <View style={[styles.statusBadge, getStatusColor(caseItem.status)]}>
                    <Text style={styles.statusText}>{caseItem.status}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{caseItem.daysOpen}</Text>
                <View style={[styles.tableCell, { flex: 0.7 }]}>
                  <View style={[styles.riskBadge, getRiskColor(caseItem.risk)]}>
                    <Text style={styles.riskText}>{caseItem.risk}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'investigating':
      return { backgroundColor: '#DBEAFE' };
    case 'escalated':
      return { backgroundColor: '#FEE2E2' };
    case 'review':
      return { backgroundColor: '#FEF3C7' };
    default:
      return { backgroundColor: '#F3F4F6' };
  }
};

const getRiskColor = (risk: string) => {
  switch (risk.toLowerCase()) {
    case 'high':
      return { backgroundColor: '#FEE2E2', borderColor: '#EF4444' };
    case 'medium':
      return { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' };
    default:
      return { backgroundColor: '#E5E7EB', borderColor: '#9CA3AF' };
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
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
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
  donutChartContainer: {
    alignItems: 'center',
  },
  donutChart: {
    width: '100%',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  legendValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#111827',
  },
  lineChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  trendItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  trendMonth: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  trendBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  trendBar: {
    width: 8,
    borderRadius: 4,
  },
  trendBarFiled: {
    backgroundColor: '#EF4444',
  },
  trendBarResolved: {
    backgroundColor: '#10B981',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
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
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#374151',
  },
  riskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  riskText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#111827',
  },
});
