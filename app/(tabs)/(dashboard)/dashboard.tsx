import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import { useRouter } from 'expo-router';

interface Complaint {
  id: string;
  date: string;
  type: string;
  evidence: string;
  status: 'pending' | 'investigating' | 'resolved' | 'closed';
}

export default function DashboardScreen() {
  const { isAuthenticated,user } = useAuth();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 375;
  const isMediumScreen = windowWidth >= 375 && windowWidth < 768;

  //const complaintsQuery = trpc.complaints.list.useQuery();
  //const complaints = complaintsQuery.data || [];
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
      let isMounted = true;
      
      const checkAuth = () => {
        try {
          if (!isMounted) return;
          
          if (!isAuthenticated) {
            router.replace('/');
          } else {
            console.log('User is authenticated:', user?.id);
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Dashboard auth check error:', error);
          if (isMounted) {
            setIsLoading(false);
          }
        }
      };
      
      checkAuth();
      
      return () => {
        isMounted = false;
      };
    }, [isAuthenticated, router]);
    
    const userId = user?.id;  // Extract user.id

    // Ensure userId exists before querying
    const complaintsQuery = trpc.complaints.list.useQuery(
      { userId },  // Pass user.id as a parameter to the query
      {
        enabled: !!userId,  // Only run the query if userId is available
      }
    );
  const getStatusColor = (status: Complaint['status']) => {
    switch (status) {
      case 'pending':
        return '#ef4444';
      case 'investigating':
        return '#f59e0b';
      case 'resolved':
        return '#10b981';
      case 'closed':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: Complaint['status']) => {
    switch (status) {
      case 'pending':
        return t.complaint.notTakenUp;
      case 'investigating':
        return t.complaint.underInvestigation;
      case 'resolved':
        return t.complaint.resolved;
      case 'closed':
        return t.complaint.closed;
      default:
        return status;
    }
  };
  const complaints = complaintsQuery.data || [];

  if (complaintsQuery.isLoading) {
    return <Text>Loading...</Text>;
  }

  if (complaintsQuery.isError) {
    return <Text>Error: {complaintsQuery.error.message}</Text>;
  }
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.foreground }]}>
            {t.dashboard.title}
          </Text>
          <Text style={[styles.count, { color: theme.colors.mutedForeground }]}>
            {complaints.length} {t.dashboard.complaints}
          </Text>
        </View>

        {complaintsQuery.isLoading && (
          <Text style={[styles.loadingText, { color: theme.colors.mutedForeground }]}>
            Loading complaints...
          </Text>
        )}

        {complaints.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <FileText size={48} color={theme.colors.mutedForeground} />
            <Text
              style={[
                styles.emptyText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              {t.dashboard.noComplaints}
            </Text>
          </View>
        ) : (
          <View style={styles.tableContainer}>
            {!isSmallScreen && (
              <View style={[styles.tableHeader, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                <Text style={[styles.tableHeaderText, { color: theme.colors.foreground, width: 40 }]}>
                  {t.dashboard.sNo}
                </Text>
                <Text style={[styles.tableHeaderText, { color: theme.colors.foreground, flex: 1 }]}>
                  {t.complaint.type}
                </Text>
                {!isMediumScreen && (
                  <Text style={[styles.tableHeaderText, { color: theme.colors.foreground, width: 100 }]}>
                    {t.complaint.date}
                  </Text>
                )}
                <Text style={[styles.tableHeaderText, { color: theme.colors.foreground, width: isMediumScreen ? 100 : 120 }]}>
                  {t.complaint.status}
                </Text>
              </View>
            )}

            {complaints.map((complaint, index) => (
              <Pressable
                key={complaint.id}
                style={({ pressed }) => [
                  styles.tableRow,
                  isSmallScreen && styles.tableRowSmall,
                  {
                    backgroundColor: pressed ? theme.colors.card : theme.colors.background,
                    borderColor: theme.colors.border,
                  },
                ]}
                testID={`complaint-${complaint.id}`}
              >
                {isSmallScreen ? (
                  <View style={styles.mobileCard}>
                    <View style={styles.mobileCardHeader}>
                      <Text style={[styles.tableCellText, { color: theme.colors.mutedForeground }]}>
                        #{index + 1}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(complaint.status) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(complaint.status) },
                          ]}
                          numberOfLines={1}
                        >
                          {getStatusLabel(complaint.status)}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.tableCellText, { color: theme.colors.primary, marginTop: spacing.xs }]} numberOfLines={2}>
                      {complaint.type}
                    </Text>
                    <Text style={[styles.tableCellSubText, { color: theme.colors.mutedForeground, marginTop: spacing.xs }]}>
                      {complaint.date}
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={[styles.tableCellText, { color: theme.colors.foreground, width: 40 }]}>
                      {index + 1}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.tableCellText, { color: theme.colors.primary }]} numberOfLines={2}>
                        {complaint.type}
                      </Text>
                      <Text style={[styles.tableCellSubText, { color: theme.colors.mutedForeground }]}>
                        {t.dashboard.clickToView}
                      </Text>
                    </View>
                    {!isMediumScreen && (
                      <Text style={[styles.tableCellText, { color: theme.colors.foreground, width: 100 }]} numberOfLines={1}>
                        {complaint.date}
                      </Text>
                    )}
                    <View style={{ width: isMediumScreen ? 100 : 120, alignItems: 'center' }}>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: getStatusColor(complaint.status) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            { color: getStatusColor(complaint.status) },
                          ]}
                          numberOfLines={1}
                        >
                          {getStatusLabel(complaint.status)}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  count: {
    fontSize: fontSize.sm,
  },
  emptyState: {
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: fontSize.base,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  tableContainer: {
    gap: 0,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  tableHeaderText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold as any,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.xs,
    gap: spacing.sm,
    minHeight: 60,
  },
  tableRowSmall: {
    flexDirection: 'column',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  mobileCard: {
    flex: 1,
  },
  mobileCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tableCellText: {
    fontSize: fontSize.sm,
  },
  tableCellSubText: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },

  statusBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: borderRadius.md,
  },
  statusText: {
    fontSize: 10,
    fontWeight: fontWeight.semibold as any,
  },
});

