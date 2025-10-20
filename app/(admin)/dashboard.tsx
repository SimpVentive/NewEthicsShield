import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { LayoutDashboard, Users, FolderOpen, MessageSquare, FileText, BarChart3, Shield, AlertCircle, Briefcase, Scale, UserCheck, Calendar, TrendingUp, Clock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const windowWidth = Dimensions.get('window').width;
const isTablet = windowWidth >= 768;

type TimeFilter = '7d' | '30d' | '90d' | 'all';

export default function AdminDashboard() {
  const router = useRouter();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const [stats] = useState({
    totalCases: 127,
    openCases: 23,
    underInvestigation: 45,
    overdueCases: 8,
    totalUsers: 156,
    activeInvestigators: 12,
    documentsProcessed: 432,
    avgResolutionTime: 12.5,
  });

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
    { label: 'All Time', value: 'all' },
  ];

  const executiveDashboards = [
    { icon: Briefcase, label: 'CEO Dashboard', description: 'Executive overview & compliance health', route: '/ceo-dashboard', color: '#1e3a8a' },
    { icon: UserCheck, label: 'CHRO Dashboard', description: 'HR compliance & case management', route: '/chro-dashboard', color: '#7c3aed' },
    { icon: Scale, label: 'Legal Dashboard', description: 'Legal & regulatory compliance', route: '/legal-dashboard', color: '#059669' },
  ];

  const menuItems = [
    { icon: Users, label: 'User Management', description: 'Manage users, roles & permissions', route: '/users', color: '#3b82f6' },
    { icon: FolderOpen, label: 'Case Management', description: 'View & manage all cases', route: '/cases', color: '#10b981' },
    { icon: MessageSquare, label: 'Communications', description: 'Messages, notifications & scheduling', route: '/communications', color: '#8b5cf6' },
    { icon: FileText, label: 'Documents', description: 'Secure document management', route: '/documents', color: '#f59e0b' },
    { icon: BarChart3, label: 'Reports & Analytics', description: 'Generate reports & insights', route: '/reports', color: '#06b6d4' },
    { icon: Shield, label: 'Audit Trail', description: 'View system audit logs', route: '/audit', color: '#ef4444' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Admin Dashboard',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
        }}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <LayoutDashboard size={32} color="#1e3a8a" />
          </View>
          <Text style={styles.headerTitle}>EthicsShield Admin Portal</Text>
          <Text style={styles.headerSubtitle}>Comprehensive Case Management System</Text>
        </View>

        <View style={styles.timeFilterContainer}>
          <View style={styles.timeFilterIcon}>
            <Calendar size={16} color="#6b7280" />
            <Text style={styles.timeFilterLabel}>Time Period:</Text>
          </View>
          <View style={styles.timeFilterButtons}>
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
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <FileText size={20} color="#3b82f6" />
            </View>
            <Text style={styles.statValue}>{stats.totalCases}</Text>
            <Text style={styles.statLabel}>Total Cases</Text>
            <View style={styles.statTrend}>
              <TrendingUp size={14} color="#10b981" />
              <Text style={[styles.statTrendText, { color: '#10b981' }]}>+12%</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <Clock size={20} color="#f59e0b" />
            </View>
            <Text style={styles.statValue}>{stats.openCases}</Text>
            <Text style={styles.statLabel}>Open Cases</Text>
            <View style={styles.statTrend}>
              <TrendingUp size={14} color="#ef4444" />
              <Text style={[styles.statTrendText, { color: '#ef4444' }]}>+3</Text>
            </View>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <BarChart3 size={20} color="#8b5cf6" />
            </View>
            <Text style={styles.statValue}>{stats.underInvestigation}</Text>
            <Text style={styles.statLabel}>Investigating</Text>
            <View style={styles.statTrend}>
              <TrendingUp size={14} color="#10b981" />
              <Text style={[styles.statTrendText, { color: '#10b981' }]}>-5%</Text>
            </View>
          </View>
          <View style={[styles.statCard, styles.statCardAlert]}>
            <View style={styles.statHeader}>
              <AlertCircle size={20} color="#ef4444" />
            </View>
            <Text style={[styles.statValue, styles.statValueAlert]}>{stats.overdueCases}</Text>
            <Text style={styles.statLabel}>Overdue Cases</Text>
            <View style={styles.statTrend}>
              <Text style={[styles.statTrendText, { color: '#ef4444' }]}>Action Needed</Text>
            </View>
          </View>
        </View>

        <View style={styles.quickStats}>
          <View style={styles.quickStatItem}>
            <Users size={20} color="#6b7280" />
            <Text style={styles.quickStatLabel}>Active Users</Text>
            <Text style={styles.quickStatValue}>{stats.totalUsers}</Text>
          </View>
          <View style={styles.quickStatItem}>
            <Shield size={20} color="#6b7280" />
            <Text style={styles.quickStatLabel}>Investigators</Text>
            <Text style={styles.quickStatValue}>{stats.activeInvestigators}</Text>
          </View>
          <View style={styles.quickStatItem}>
            <FileText size={20} color="#6b7280" />
            <Text style={styles.quickStatLabel}>Documents</Text>
            <Text style={styles.quickStatValue}>{stats.documentsProcessed}</Text>
          </View>
          <View style={styles.quickStatItem}>
            <BarChart3 size={20} color="#6b7280" />
            <Text style={styles.quickStatLabel}>Avg Resolution</Text>
            <Text style={styles.quickStatValue}>{stats.avgResolutionTime}d</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Executive Dashboards</Text>
        <View style={styles.menuGrid}>
          {executiveDashboards.map((item, index) => (
            <TouchableOpacity
              key={`exec-${index}`}
              style={[styles.menuCard, isTablet && styles.menuCardTablet]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: `${item.color}15` }]}>  
                <item.icon size={28} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Management Modules</Text>
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuCard, isTablet && styles.menuCardTablet]}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.menuIconContainer, { backgroundColor: `${item.color}15` }]}>
                <item.icon size={28} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statCardAlert: {
    backgroundColor: '#fef2f2',
  },
  timeFilterContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  timeFilterIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  timeFilterLabel: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#1e3a8a',
  },
  timeFilterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeFilterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  timeFilterButtonActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  timeFilterButtonText: {
    fontSize: 13,
    fontWeight: '500' as any,
    color: '#6b7280',
  },
  timeFilterButtonTextActive: {
    color: '#ffffff',
  },
  statHeader: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statTrendText: {
    fontSize: 12,
    fontWeight: '600' as any,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  statValueAlert: {
    color: '#ef4444',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  quickStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  quickStatItem: {
    flex: 1,
    minWidth: isTablet ? '23%' : '46%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  quickStatLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 4,
    textAlign: 'center',
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 16,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuCard: {
    flex: 1,
    minWidth: isTablet ? '30%' : '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  menuCardTablet: {
    minWidth: '30%',
  },
  menuIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
});
