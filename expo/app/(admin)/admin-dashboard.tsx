import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Users, FolderOpen, MessageSquare, FileText, BarChart3, Shield, AlertCircle, Clock, CheckCircle, AlertTriangle, Activity, ArrowUpRight, ArrowDownRight, Eye, ChevronRight, Bell, Settings, LogOutIcon, GraduationCap, BookOpen, Award, Siren, ClipboardCheck } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';

const windowWidth = Dimensions.get('window').width;
const isTablet = windowWidth >= 768;

type TimeFilter = '7d' | '30d' | '90d' | '1y' | 'all';

interface CategoryData {
  id: string;
  name: string;
  count: number;
  color: string;
  trend: number;
  icon: any;
}

interface TrendData {
  period: string;
  filed: number;
  resolved: number;
  pending: number;
}

interface NewComplaint {
  id: number;
  complaintId: string;
  filingDate: string;
  status: string;
  category: string;
  harassmentType: string | null;
  severity: string;
  respondentName: string | null;
  isAnonymous: boolean;
  trackingId: string;
  hoursSinceFiling: number;
  isUrgent: boolean;
}

export default function AdminDashboard() {
  const { isAuthenticated,user,logout,isLoading  } = useAuth();
  const router = useRouter();
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');
  const [bellAnimation] = useState(new Animated.Value(0));
  useEffect(() => {
    if (isLoading) return; // wait for Auth to initialize

    if (!isAuthenticated || !user || user.role !== 'admin') {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, user]);

  const { data: newComplaintsData, isLoading: loadingNewComplaints } = trpc.admin.dashboard.newComplaints.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const { data: statsData, isLoading: loadingStats } = trpc.admin.dashboard.stats.useQuery({ timeFilter });

  React.useEffect(() => {
    if (newComplaintsData && newComplaintsData.total > 0) {
      Animated.sequence([
        Animated.timing(bellAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: -1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnimation, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [newComplaintsData?.total]);
  
  const stats = statsData?.stats || {
    totalComplaints: 0,
    activeInvestigations: 0,
    avgResolutionDays: 0,
    resolvedCases: 0,
    overdueHighPriority: 0,
    complianceRate: 0,
    totalUsers: 0,
    trainingsCompleted: 0,
  };

  const categoryData: CategoryData[] = (statsData?.categoryData || []).map((cat: any) => ({
    id: cat.id,
    name: cat.name,
    count: cat.count,
    color: cat.color,
    trend: cat.trend,
    icon: getIconForCategory(cat.name),
  }));

  const trendData: TrendData[] = (statsData?.trendData || []).map((item: any) => ({
    period: item.month || item.period || '',
    filed: item.filed || 0,
    resolved: item.resolved || 0,
    pending: item.pending || 0,
  }));

  function getIconForCategory(category: string) {
    const iconMap: Record<string, any> = {
      'posh': AlertTriangle,
      'financial': Shield,
      'data-privacy': AlertCircle,
      'harassment': AlertCircle,
      'corruption': Shield,
      'policy-violation': FileText,
      'safety': AlertCircle,
    };
    return iconMap[category] || AlertCircle;
  }
  const handleLogout = () => {
    console.log('User logging out');
    logout();
    router.replace('/');
  };

  const timeFilters: { label: string; value: TimeFilter }[] = [
    { label: '7 Days', value: '7d' },
    { label: '30 Days', value: '30d' },
    { label: '90 Days', value: '90d' },
    { label: '1 Year', value: '1y' },
    { label: 'All Time', value: 'all' },
  ];

  const menuItems = [
    { icon: Users, label: 'User Management', description: 'Manage users, roles & permissions', route: '/(admin)/users', color: '#3b82f6' },
    { icon: BookOpen, label: 'Policy Management', description: 'Upload, edit & delete policies', route: '/(admin)/policies', color: '#0d9488' },
    { icon: Award, label: 'Certificate Settings', description: 'Logo, signatory & certificate design', route: '/(admin)/certificate-settings', color: '#7c3aed' },
    { icon: ClipboardCheck, label: 'Quiz Settings', description: 'Pass % and attempts per policy', route: '/(admin)/quiz-settings', color: '#f97316' },
    { icon: FolderOpen, label: 'Case Management', description: 'View & manage all cases', route: '/(admin)/cases', color: '#10b981' },
    { icon: GraduationCap, label: 'POSH Trainers', description: 'Manage external trainers & consultants', route: '/(admin)/trainers', color: '#ec4899' },
    { icon: MessageSquare, label: 'Communications', description: 'Messages, notifications & scheduling', route: '/(admin)/communications', color: '#8b5cf6' },
    { icon: FileText, label: 'Documents', description: 'Secure document management', route: '/(admin)/documents', color: '#f59e0b' },
    { icon: BarChart3, label: 'Reports & Analytics', description: 'Generate reports & insights', route: '/(admin)/reports', color: '#06b6d4' },
    { icon: Shield, label: 'Audit Trail', description: 'View system audit logs', route: '/(admin)/audit', color: '#ef4444' },
    { icon: Siren, label: 'Emergency Escalations', description: 'Critical risk escalation & rapid response', route: '/(admin)/emergency-escalations', color: '#dc2626' },
    { icon: LogOutIcon, label: 'Logout', description: 'Logout from the admin panel', route: '/', color: '#ef4444' },
  ];

  const handleDrillDown = (filter: 'all' | 'active' | 'resolved' | 'overdue') => {
    router.push(`/(admin)/complaints-detail?filter=${filter}&view=cases` as any);
  };

  const handleCategoryDrillDown = (category: string) => {
    router.push(`/(admin)/complaints-detail?filter=all&category=${category}&view=cases` as any);
  };

  const handleNewComplaintClick = (complaint: NewComplaint) => {
    if (complaint.category === 'POSH') {
      router.push(`/(admin)/case-detail?caseId=${complaint.id}` as any);
    } else {
      router.push(`/(admin)/case-detail?caseId=${complaint.id}` as any);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Admin Dashboard',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity
              style={styles.headerSettingsButton}
              onPress={() => router.push('/test-connection' as any)}
              activeOpacity={0.7}
            >
              <Settings size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              style={styles.headerBellButton}
              onPress={() => router.push('/(admin)/complaints-detail?filter=new&view=cases' as any)}
              activeOpacity={0.7}
            >
              <Animated.View style={{ transform: [{ rotate: bellAnimation.interpolate({
                inputRange: [-1, 1],
                outputRange: ['-20deg', '20deg']
              })}] }}>
                <Bell size={24} color="#ffffff" />
              </Animated.View>
              {!loadingNewComplaints && newComplaintsData && newComplaintsData.total > 0 && (
                <View style={styles.headerBellBadge}>
                  <Text style={styles.headerBellBadgeText}>
                    {newComplaintsData.total > 99 ? '99+' : newComplaintsData.total}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.headerTitle}>EthicsShield Admin</Text>
              <Text style={styles.headerSubtitle}>Ethics & Compliance Dashboard</Text>
            </View>
            <View style={styles.headerIcon}>
              <Shield size={28} color="#1e3a8a" />
            </View>
          </View>
        </View>

        {!loadingNewComplaints && newComplaintsData && newComplaintsData.total > 0 && (
          <View style={styles.notificationSection}>
            <View style={styles.notificationHeader}>
              <View style={styles.notificationIconContainer}>
                <Bell size={20} color="#ffffff" />
                {newComplaintsData.total > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>{newComplaintsData.total}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.notificationTitle}>New Complaints Received</Text>
            </View>
            <Text style={styles.notificationSubtitle}>
              {newComplaintsData.total} complaint{newComplaintsData.total !== 1 ? 's' : ''} awaiting acknowledgment
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.notificationList}>
              {newComplaintsData.complaints.slice(0, 5).map((complaint: NewComplaint) => (
                <TouchableOpacity
                  key={complaint.id}
                  style={[
                    styles.notificationCard,
                    complaint.isUrgent && styles.notificationCardUrgent,
                  ]}
                  onPress={() => handleNewComplaintClick(complaint)}
                  activeOpacity={0.7}
                >
                  {complaint.isUrgent && (
                    <View style={styles.urgentBadge}>
                      <AlertTriangle size={12} color="#ffffff" />
                      <Text style={styles.urgentBadgeText}>URGENT</Text>
                    </View>
                  )}
                  <View style={styles.notificationCardHeader}>
                    <View style={[styles.categoryTag, { backgroundColor: complaint.category === 'POSH' ? '#ef4444' : '#8b5cf6' }]}>
                      <Text style={styles.categoryTagText}>{complaint.category}</Text>
                    </View>
                    <Text style={styles.complaintId}>{complaint.complaintId}</Text>
                  </View>
                  <Text style={styles.notificationCardTitle} numberOfLines={2}>
                    {complaint.isAnonymous ? 'Anonymous Complaint' : `Re: ${complaint.respondentName}`}
                  </Text>
                  <View style={styles.notificationCardFooter}>
                    <Clock size={12} color="#6b7280" />
                    <Text style={styles.notificationTime}>
                      {Math.floor(complaint.hoursSinceFiling)}h ago
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
              {newComplaintsData.total > 5 && (
                <TouchableOpacity
                  style={styles.viewAllCard}
                  onPress={() => router.push('/(admin)/complaints-detail?filter=new&view=cases' as any)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.viewAllCardText}>View All</Text>
                  <Text style={styles.viewAllCardCount}>+{newComplaintsData.total - 5} more</Text>
                  <ChevronRight size={20} color="#3b82f6" />
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        )}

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

        <View style={styles.statsGrid}>
          <TouchableOpacity 
            style={styles.statCard} 
            onPress={() => handleDrillDown('all')}
            activeOpacity={0.7}
          >
            <View style={styles.statCardContent}>
              <View style={styles.statIconBg}>
                <FileText size={24} color="#3b82f6" />
              </View>
              <View style={styles.statInfo}>
                <Text style={styles.statValue}>{stats.totalComplaints}</Text>
                <Text style={styles.statLabel}>Total Complaints</Text>
              </View>
            </View>
            <View style={styles.statFooter}>
              <ArrowUpRight size={12} color="#10b981" />
              <Text style={[styles.statTrendText, { color: '#10b981' }]}>+12% this month</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statCard} 
            onPress={() => handleDrillDown('active')}
            activeOpacity={0.7}
          >
            <View style={styles.statCardContent}>
              <View style={[styles.statIconBg, { backgroundColor: '#fef3c7' }]}>
                <Activity size={24} color="#f59e0b" />
              </View>
              <View style={styles.statInfo}>
                <Text style={styles.statValue}>{stats.activeInvestigations}</Text>
                <Text style={styles.statLabel}>Active Cases</Text>
              </View>
            </View>
            <View style={styles.statFooter}>
              <Eye size={12} color="#f59e0b" />
              <Text style={[styles.statTrendText, { color: '#f59e0b' }]}>Under review</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.statCard} 
            onPress={() => handleDrillDown('resolved')}
            activeOpacity={0.7}
          >
            <View style={styles.statCardContent}>
              <View style={[styles.statIconBg, { backgroundColor: '#d1fae5' }]}>
                <CheckCircle size={24} color="#10b981" />
              </View>
              <View style={styles.statInfo}>
                <Text style={styles.statValue}>{stats.resolvedCases}</Text>
                <Text style={styles.statLabel}>Resolved</Text>
              </View>
            </View>
            <View style={styles.statFooter}>
              <ArrowDownRight size={12} color="#10b981" />
              <Text style={[styles.statTrendText, { color: '#10b981' }]}>-8% pending</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.statCard, styles.statCardUrgent]} 
            onPress={() => handleDrillDown('overdue')}
            activeOpacity={0.7}
          >
            <View style={styles.statCardContent}>
              <View style={[styles.statIconBg, { backgroundColor: '#fee2e2' }]}>
                <AlertTriangle size={24} color="#ef4444" />
              </View>
              <View style={styles.statInfo}>
                <Text style={[styles.statValue, { color: '#ef4444' }]}>{stats.overdueHighPriority}</Text>
                <Text style={styles.statLabel}>Overdue</Text>
              </View>
            </View>
            <View style={styles.statFooter}>
              <Clock size={12} color="#ef4444" />
              <Text style={[styles.statTrendText, { color: '#ef4444' }]}>Action needed</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{stats.avgResolutionDays}</Text>
            <Text style={styles.metricLabel}>Avg Resolution Days</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{stats.complianceRate}%</Text>
            <Text style={styles.metricLabel}>Compliance Rate</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{stats.totalUsers}</Text>
            <Text style={styles.metricLabel}>Total Users</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Complaint Categories</Text>
          <TouchableOpacity onPress={() => router.push('/(admin)/cases' as any)}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.categoriesWrapper}>
          {categoryData.map((category, index) => {
            const percentage = ((category.count / Number(stats.totalComplaints)) * 100).toFixed(1);
            return (
              <TouchableOpacity
                key={index}
                style={styles.categoryRow}
                onPress={() => handleCategoryDrillDown(category.id)}
                activeOpacity={0.7}
              >
                <View style={styles.categoryLeft}>
                  <Text style={styles.categoryRowName}>{category.name}</Text>
                  <View style={styles.categoryRowInfo}>
                    <View style={styles.categoryProgressBar}>
                      <View 
                        style={[
                          styles.categoryProgressFill, 
                          { 
                            width: `${percentage}%` as any,
                            backgroundColor: category.color 
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.categoryPercentage}>{percentage}%</Text>
                  </View>
                </View>
                <View style={styles.categoryRight}>
                  <Text style={styles.categoryCountLarge}>{category.count}</Text>
                  <ChevronRight size={20} color="#9ca3af" />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Case Trends</Text>
          <TouchableOpacity onPress={() => router.push('/(admin)/reports' as any)}>
            <Text style={styles.viewAllText}>Details</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.chartCard}
          onPress={() => router.push('/(admin)/reports' as any)}
          activeOpacity={0.8}
        >
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
              <Text style={styles.legendText}>Filed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Resolved</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
              <Text style={styles.legendText}>Pending</Text>
            </View>
          </View>
          <View style={styles.chartContainer}>
            {trendData.map((data, index) => {
              const maxValue = Math.max(...trendData.map(d => Math.max(d.filed, d.resolved, d.pending)));
              return (
                <View key={index} style={styles.chartBar}>
                  <View style={styles.chartBars}>
                    <View style={[styles.bar, { height: (data.filed / maxValue) * 120, backgroundColor: '#3b82f6' }]} />
                    <View style={[styles.bar, { height: (data.resolved / maxValue) * 120, backgroundColor: '#10b981' }]} />
                    <View style={[styles.bar, { height: (data.pending / maxValue) * 120, backgroundColor: '#f59e0b' }]} />
                  </View>
                  <Text style={styles.chartLabel}>{data.period}</Text>
                </View>
              );
            })}
          </View>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuCard, isTablet && styles.menuCardTablet]}
              onPress={() =>
                item.label === 'Logout'
                  ? handleLogout()
                  : router.push(item.route as any)
              }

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
    backgroundColor: '#f3f4f6',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: isTablet ? '23%' : '47%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardUrgent: {
    borderWidth: 2,
    borderColor: '#fee2e2',
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  statIconBg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  timeFilterContainer: {
    marginBottom: 20,
  },
  timeFilterButtons: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 2,
  },
  timeFilterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  timeFilterButtonActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
    shadowOpacity: 0.15,
    elevation: 3,
  },
  timeFilterButtonText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  timeFilterButtonTextActive: {
    color: '#ffffff',
  },
  statTrendText: {
    fontSize: 11,
    fontWeight: '600' as any,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600' as any,
  },
  metricsRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 12,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500' as any,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#111827',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#3b82f6',
  },
  categoriesWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    gap: 16,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  categoryLeft: {
    flex: 1,
    marginRight: 16,
  },
  categoryRowName: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
    marginBottom: 8,
  },
  categoryRowInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryProgressBar: {
    flex: 1,
    height: 10,
    backgroundColor: '#e5e7eb',
    borderRadius: 5,
    overflow: 'hidden',
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 5,
  },
  categoryPercentage: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#6b7280',
    minWidth: 45,
    textAlign: 'right',
  },
  categoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryCountLarge: {
    fontSize: 24,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    minWidth: 40,
    textAlign: 'right',
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 160,
    paddingHorizontal: 10,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 120,
    marginBottom: 8,
  },
  bar: {
    width: 12,
    borderRadius: 4,
  },
  chartLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as any,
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
  notificationSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#ef4444',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  notificationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative' as any,
  },
  notificationBadge: {
    position: 'absolute' as any,
    top: -4,
    right: -4,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  notificationBadgeText: {
    fontSize: 11,
    fontWeight: '700' as any,
    color: '#ef4444',
  },
  notificationTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
    color: '#111827',
    flex: 1,
  },
  notificationSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 16,
  },
  notificationList: {
    flexDirection: 'row',
    gap: 12,
  },
  notificationCard: {
    width: 240,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    position: 'relative' as any,
  },
  notificationCardUrgent: {
    borderColor: '#ef4444',
    borderWidth: 2,
    backgroundColor: '#fef2f2',
  },
  urgentBadge: {
    position: 'absolute' as any,
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgentBadgeText: {
    fontSize: 10,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  notificationCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  complaintId: {
    fontSize: 11,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  notificationCardTitle: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#111827',
    marginBottom: 12,
    lineHeight: 18,
  },
  notificationCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notificationTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  viewAllCard: {
    width: 160,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderStyle: 'dashed' as any,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewAllCardText: {
    fontSize: 14,
    fontWeight: '700' as any,
    color: '#3b82f6',
  },
  viewAllCardCount: {
    fontSize: 12,
    color: '#6b7280',
  },
  headerBellButton: {
    position: 'relative' as any,
    marginRight: 16,
    padding: 8,
  },
  headerBellBadge: {
    position: 'absolute' as any,
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: '#1e3a8a',
  },
  headerBellBadgeText: {
    fontSize: 11,
    fontWeight: '700' as any,
    color: '#ffffff',
  },
  headerSettingsButton: {
    marginLeft: 16,
    padding: 8,
  },
});
