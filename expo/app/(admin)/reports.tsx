import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  BarChart3,
  Calendar,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
type TimeFilter = '7d' | '30d' | '90d' | '1y' | 'all';
export default function ReportsAnalytics() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | '1y' | 'all'>('30d');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const { data: ceoData, isLoading } = trpc.admin.dashboard.ceo.useQuery({ timeFilter });
  //const { data: statsData, isLoading: loadingStats } = trpc.admin.dashboard.stats.useQuery({ timeFilter });
  /*const periods = [
    { label: 'Week', value: 'week' as const },
    { label: 'Month', value: 'month' as const },
    { label: 'Quarter', value: 'quarter' as const },
    { label: 'Year', value: 'year' as const },
  ];*/
  const periods: { label: string; value: TimeFilter }[] = [
    { label: '7 Days', value: '7d' },
    { label: '30 Days', value: '30d' },
    { label: '90 Days', value: '90d' },
    { label: '1 Year', value: '1y' },
    { label: 'All Time', value: 'all' },
  ];

  const parseDepartmentValue = (value: unknown) => {
    if (!value) return [] as any[];

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return [] as any[];
      if (trimmed.toLowerCase() === 'no data') return [] as any[];

      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && typeof parsed === 'object') return [parsed];
        return [] as any[];
      } catch {
        return [{ name: trimmed }];
      }
    }

    if (Array.isArray(value)) return value as any[];
    if (typeof value === 'object') return [value as any];

    return [] as any[];
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Reports & Analytics',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/admin-dashboard' as any)}
              style={{ marginLeft: 16 }}
            >
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <TouchableOpacity
        style={styles.generateReportButton}
        onPress={() => router.push('/annual-report' as any)}
        activeOpacity={0.8}
      >
        <View style={styles.generateReportContent}>
          <Calendar size={24} color="#ffffff" />
          <View style={styles.generateReportTextContainer}>
            <Text style={styles.generateReportTitle}>Generate Annual POSH Report</Text>
            <Text style={styles.generateReportSubtitle}>Section 21(1) Compliance Report</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.periodSelector}>
        {periods.map((period) => (
          <TouchableOpacity
            key={period.value}
            style={[
              styles.periodButton,
              selectedPeriod === period.value && styles.periodButtonActive,
            ]}
            onPress={() => {setTimeFilter(period.value);setSelectedPeriod(period.value);}}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.periodButtonText,
                selectedPeriod === period.value && styles.periodButtonTextActive,
              ]}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Key Metrics</Text>
            
            <View style={styles.metricsGrid}>
              <View style={[styles.metricCard, { borderLeftColor: '#3b82f6' }]}>
                <View style={styles.metricIconContainer}>
                  <FileText size={24} color="#3b82f6" />
                </View>
                <Text style={styles.metricValue}>{ceoData?.metrics.totalCases || 0}</Text>
                <Text style={styles.metricLabel}>Total Cases</Text>
                {/* <View style={styles.metricTrend}>
                  <TrendingUp size={14} color="#10b981" />
                  <Text style={[styles.metricTrendText, { color: '#10b981' }]}>+12%</Text>
                </View> */}
              </View>

              <View style={[styles.metricCard, { borderLeftColor: '#f59e0b' }]}>
                <View style={styles.metricIconContainer}>
                  <Clock size={24} color="#f59e0b" />
                </View>
                <Text style={styles.metricValue}>{Math.floor((ceoData?.metrics.openCases || 0))}</Text>
                <Text style={styles.metricLabel}>Pending</Text>
                {/* <View style={styles.metricTrend}>
                  <TrendingDown size={14} color="#ef4444" />
                  <Text style={[styles.metricTrendText, { color: '#ef4444' }]}>-5%</Text>
                </View> */}
              </View>

              <View style={[styles.metricCard, { borderLeftColor: '#10b981' }]}>
                <View style={styles.metricIconContainer}>
                  <CheckCircle size={24} color="#10b981" />
                </View>
                <Text style={styles.metricValue}>{Math.floor((ceoData?.metrics.resolvedCases || 0))}</Text>
                <Text style={styles.metricLabel}>Resolved</Text>
                {/* <View style={styles.metricTrend}>
                  <TrendingUp size={14} color="#10b981" />
                  <Text style={[styles.metricTrendText, { color: '#10b981' }]}>+8%</Text>
                </View> */}
              </View>

              <View style={[styles.metricCard, { borderLeftColor: '#ef4444' }]}>
                <View style={styles.metricIconContainer}>
                  <AlertTriangle size={24} color="#ef4444" />
                </View>
                <Text style={styles.metricValue}>{ceoData?.priorityCases.filter((p) => p.risk === 'High').length || 0}</Text>
                <Text style={styles.metricLabel}>Critical</Text>
                {/* <View style={styles.metricTrend}>
                  <TrendingDown size={14} color="#10b981" />
                  <Text style={[styles.metricTrendText, { color: '#10b981' }]}>-15%</Text>
                </View> */}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Case Resolution Time</Text>
            <View style={styles.chartCard}>
              <View style={styles.chartPlaceholder}>
                <BarChart3 size={48} color="#9ca3af" />
                <Text style={styles.chartPlaceholderText}>Chart visualization</Text>
                <Text style={styles.chartPlaceholderSubtext}>
                  Avg Resolution: 12 days
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Compliance Metrics</Text>
            
            <View style={styles.complianceCard}>
              <View style={styles.complianceRow}>
                <Text style={styles.complianceLabel}>SLA Compliance</Text>
                <Text style={[styles.complianceValue, { color: '#10b981' }]}>94%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '94%', backgroundColor: '#10b981' }]} />
              </View>
            </View>

            <View style={styles.complianceCard}>
              <View style={styles.complianceRow}>
                <Text style={styles.complianceLabel}>Documentation Complete</Text>
                <Text style={[styles.complianceValue, { color: '#f59e0b' }]}>87%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '87%', backgroundColor: '#f59e0b' }]} />
              </View>
            </View>

            <View style={styles.complianceCard}>
              <View style={styles.complianceRow}>
                <Text style={styles.complianceLabel}>Response Time</Text>
                <Text style={[styles.complianceValue, { color: '#3b82f6' }]}>91%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '91%', backgroundColor: '#3b82f6' }]} />
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Categories</Text>
            {(ceoData?.departmentCases ?? []).slice(0, 5).map((category: any, index: number) => {
              const dept = parseDepartmentValue(category.department);
              const departmentName = dept?.[0]?.name || category.department || 'No Department';

              return (
                <View key={index} style={styles.categoryCard}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>
                      {departmentName}
                    </Text>

                    <Text style={styles.categoryCount}>
                      {category.count} cases
                    </Text>
                  </View>

                  <View style={styles.categoryBar}>
                    <View
                      style={[
                        styles.categoryBarFill,
                        {
                          width: `${
                            Math.min(
                              (Number(category.count) /
                                Math.max(ceoData?.metrics.totalCases || 1, 1)) *
                                100,
                              100
                            )
                          }%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  periodSelector: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  periodButtonText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  periodButtonTextActive: {
    color: '#ffffff',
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
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#111827',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  metricIconContainer: {
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricTrendText: {
    fontSize: 11,
    fontWeight: '600' as any,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 12,
  },
  chartPlaceholderSubtext: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  complianceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  complianceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  complianceLabel: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  complianceValue: {
    fontSize: 18,
    fontWeight: '700' as any,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#111827',
  },
  categoryCount: {
    fontSize: 12,
    color: '#6b7280',
  },
  categoryBar: {
    height: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    backgroundColor: '#1e3a8a',
    borderRadius: 3,
  },
  generateReportButton: {
    backgroundColor: '#1e3a8a',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  generateReportContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
  generateReportTextContainer: {
    flex: 1,
  },
  generateReportTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    color: '#ffffff',
    marginBottom: 4,
  },
  generateReportSubtitle: {
    fontSize: 13,
    color: '#dbeafe',
  },
});
