import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { trpc } from '@/lib/trpc';
import { TrendingUp, TrendingDown } from 'lucide-react-native';

const { width } = Dimensions.get('window');

type TimeFilter = '7d' | '30d' | '90d' | 'all';

export default function CHRODashboardScreen() {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const { data, isLoading } = trpc.admin.dashboard.chro.useQuery();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'HR Compliance Dashboard' }} />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </View>
    );
  }

  const metrics = data?.metrics;
  const employeeCategories = data?.employeeCategories || [];
  const deptTraining = data?.deptTraining || [];
  const recentCases = data?.recentCases || [];

  const colors = ['#3B82F6', '#F59E0B', '#10B981', '#8B5CF6'];

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: '7D', value: '7d' },
    { label: '30D', value: '30d' },
    { label: '90D', value: '90d' },
    { label: 'All', value: 'all' },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'HR Compliance Dashboard' }} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>HR Compliance Dashboard</Text>
              <Text style={styles.headerSubtitle}>Workforce compliance metrics and HR case management</Text>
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
            <Text style={styles.metricValue}>{metrics?.activePoshCases || 0}</Text>
            <Text style={styles.metricLabel}>POSH Cases (Active)</Text>
            <View style={styles.metricChange}>
              <Text style={[styles.metricChangeText, styles.metricChangeNegative]}>
                +{metrics?.poshCasesThisWeek || 0} this week
              </Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.codeOfConductCases || 0}</Text>
            <Text style={styles.metricLabel}>Code of Conduct</Text>
            <View style={styles.metricChange}>
              <TrendingDown size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                {metrics?.conductCasesChange || 0} vs last month
              </Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.mandatoryTraining || 0}%</Text>
            <Text style={styles.metricLabel}>Mandatory Training</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>+8% this quarter</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{metrics?.avgResolutionDays || 0} days</Text>
            <Text style={styles.metricLabel}>Avg Resolution</Text>
            <View style={styles.metricChange}>
              <TrendingDown size={14} color="#10B981" />
              <Text style={[styles.metricChangeText, styles.metricChangePositive]}>-5 days vs target</Text>
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Employee Categories</Text>
            <View style={styles.pieChartContainer}>
              {employeeCategories.map((category: { category: string; count: number }, index: number) => {
                const total = employeeCategories.reduce((sum: number, c: { count: number }) => sum + c.count, 0);
                const percentage = ((category.count / total) * 100).toFixed(1);
                return (
                  <View key={category.category} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: colors[index % colors.length] }]} />
                    <Text style={styles.legendText}>{category.category}</Text>
                    <Text style={styles.legendValue}>{category.count} ({percentage}%)</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Training Completion by Dept</Text>
            <View style={styles.barChartContainer}>
              {deptTraining.map((dept: { department: string; trainingPercentage: number }) => (
                <View key={dept.department} style={styles.barItem}>
                  <View style={styles.barRow}>
                    <Text style={styles.barLabel}>{dept.department}</Text>
                    <Text style={styles.barValue}>{dept.trainingPercentage}%</Text>
                  </View>
                  <View style={styles.barBackground}>
                    <View style={[styles.barFill, { width: `${dept.trainingPercentage}%` }]} />
                  </View>
                </View>
              ))}
            </View>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#10B981' }]} />
                <Text style={styles.legendText}>Training %</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.tableCard}>
          <Text style={styles.tableTitle}>Recent HR Cases</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Case ID</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Complainant</Text>
              <Text style={[styles.tableHeaderText, { flex: 1.2 }]}>Category</Text>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>Assigned To</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Status</Text>
              <Text style={[styles.tableHeaderText, { flex: 0.8 }]}>Due Date</Text>
            </View>
            {recentCases.map((caseItem: { caseId: string; complainant: string; category: string; assignedTo: string; status: string; dueDate: string }, index: number) => (
              <TouchableOpacity key={`${caseItem.caseId}-${index}`} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 1, color: '#3B82F6' }]}>{caseItem.caseId}</Text>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{caseItem.complainant}</Text>
                <Text style={[styles.tableCell, { flex: 1.2 }]}>{caseItem.category}</Text>
                <Text style={[styles.tableCell, { flex: 1, color: '#6366F1' }]}>{caseItem.assignedTo}</Text>
                <View style={[styles.tableCell, { flex: 0.8 }]}>
                  <View style={[styles.statusBadge, getStatusColor(caseItem.status)]}>
                    <Text style={styles.statusText}>{caseItem.status}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{caseItem.dueDate}</Text>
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
    case 'review':
      return { backgroundColor: '#FEF3C7' };
    case 'resolved':
      return { backgroundColor: '#D1FAE5' };
    default:
      return { backgroundColor: '#F3F4F6' };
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
    backgroundColor: '#7c3aed',
    borderColor: '#7c3aed',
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
  pieChartContainer: {
    paddingVertical: 8,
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
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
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
});
