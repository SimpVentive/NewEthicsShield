import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Modal, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText, Clock, CheckCircle, AlertCircle, XCircle, Calendar, Tag, Eye, X, MapPin } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import { useFocusEffect, useRouter } from 'expo-router';

interface Complaint {
  id: string;
  date: string;
  type: string;
  evidence: string;
  status: 'pending' | 'investigating' | 'resolved' | 'closed';
}

export default function DashboardScreen() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [selectedComplaint, setSelectedComplaint] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const userId = user?.id ?? "";

  // all hooks run every render
  const complaintsQuery = trpc.complaints.list.useQuery(
    { userId },
    { enabled: !!userId }
  );

  const complaintDetailsQuery = trpc.complaints.get.useQuery(
    { id: selectedComplaint ?? "" },
    { enabled: !!selectedComplaint }
  );

  // The dashboard tab stays mounted, so refresh the list each time it comes into view.
  // Otherwise a complaint raised in another tab doesn't show until the app restarts.
  const refetchComplaints = complaintsQuery.refetch;
  useFocusEffect(
    useCallback(() => {
      if (userId) refetchComplaints();
    }, [userId, refetchComplaints])
  );

  // redirect hook
  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user || user.role === 'admin') {
      // Delay navigation to avoid crash
      setTimeout(() => router.replace('/'), 0);
    }
  }, [isLoading, isAuthenticated, user]);

  // Prevent screen from rendering briefly
  if (isLoading || !isAuthenticated || !user) {
    return null;
  }
  
  // 🔥 UNIFIED SCREEN RETURN  
  // (NO early returns anywhere in the component)
  if (isLoading || !isAuthenticated || !user) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const complaints = complaintsQuery.data || [];

  const groupedComplaints = {
    pending: complaints.filter(c => c.status === "pending"),
    investigating: complaints.filter(c => c.status === "investigating"),
    resolved: complaints.filter(c => c.status === "resolved"),
    closed: complaints.filter(c => c.status === "closed"),
  };


  const handleViewComplaint = (complaintId: string) => {
    setSelectedComplaint(complaintId);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedComplaint(null);
  };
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
    console.log('Getting status label for status:', status);
    switch (status) {
      case 'pending':
        return t.complaint.notTakenUp;
      case 'investigating':
        return t.complaint.investigating;
      case 'resolved':
        return t.complaint.resolved;
      case 'closed':
        return t.complaint.closed;
      default:
        return status;
    }
  };

  const getStatusIcon = (status: Complaint['status']) => {
    switch (status) {
      case 'pending':
        return Clock;
      case 'investigating':
        return AlertCircle;
      case 'resolved':
        return CheckCircle;
      case 'closed':
        return XCircle;
      default:
        return Clock;
    }
  };


  return (
    <View style={[styles.container, { backgroundColor: '#f8fafc' }]}>
      {/* LOADING UI */}
      {complaintsQuery.isLoading && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading complaints...</Text>
        </View>
      )}

      {/* ERROR UI */}
      {complaintsQuery.isError && (
        <View style={styles.loadingContainer}>
          <Text style={{ color: "red" }}>
            Error: {complaintsQuery.error.message}
          </Text>
        </View>
      )}

      {/* EMPTY + LIST UI */}
      {!complaintsQuery.isLoading && !complaintsQuery.isError && (
        <>
        
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: '#0f172a' }]}>
                {t.dashboard.title}
              </Text>
              <Text style={[styles.subtitle, { color: '#64748b' }]}>
                {complaints.length} Active {t.dashboard.complaints}
              </Text>
            </View>
          </View>

          {complaintsQuery.isLoading && (
            <View style={styles.loadingContainer}>
              <Text style={[styles.loadingText, { color: theme.colors.mutedForeground }]}>
                Loading complaints...
              </Text>
            </View>
          )}

          {complaints.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyState,
                  {
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                  },
                ]}
              >
                <FileText size={48} color="#94a3b8" />
                <Text
                  style={[
                    styles.emptyText,
                    { color: '#64748b' },
                  ]}
                >
                  {t.dashboard.noComplaints}
                </Text>
              </View>
            </View>
          ) : (
            <ScrollView
              horizontal
              style={styles.boardScroll}
              contentContainerStyle={[
                styles.boardContent,
              ]}
              showsHorizontalScrollIndicator={false}
            >
              {Object.entries(groupedComplaints).map(([status, statusComplaints]) => {
                const StatusIcon = getStatusIcon(status as Complaint['status']);
                return (
                  <View key={status} style={styles.column}>
                    <View style={styles.columnHeader}>
                      <View style={styles.columnHeaderLeft}>
                        <StatusIcon size={18} color={getStatusColor(status as Complaint['status'])} />
                        <Text style={[styles.columnTitle, { color: '#0f172a' }]}>
                          {getStatusLabel(status as Complaint['status'])}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.countBadge,
                          { backgroundColor: getStatusColor(status as Complaint['status']) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.countText,
                            { color: getStatusColor(status as Complaint['status']) },
                          ]}
                        >
                          {statusComplaints.length}
                        </Text>
                      </View>
                    </View>

                    <ScrollView
                      style={styles.cardsScroll}
                      contentContainerStyle={styles.cardsContainer}
                      showsVerticalScrollIndicator={false}
                    >
                      {statusComplaints.map((complaint, index) => (
                        <Pressable
                          key={complaint.id}
                          style={({ pressed }) => [
                            styles.card,
                            {
                              backgroundColor: '#ffffff',
                              borderLeftColor: getStatusColor(complaint.status),
                              opacity: pressed ? 0.8 : 1,
                              transform: pressed ? [{ scale: 0.98 }] : [{ scale: 1 }],
                            },
                          ]}
                          onPress={() => handleViewComplaint(complaint.id)}
                          testID={`complaint-${complaint.id}`}
                        >
                          <View style={styles.cardHeader}>
                            <View style={styles.cardNumber}>
                              <Text style={[styles.cardNumberText, { color: '#64748b' }]}>
                                #{complaint.complaintId.toUpperCase()}
                              </Text>
                            </View>
                          </View>

                          <Text
                            style={[styles.cardTitle, { color: '#0f172a' }]}
                            numberOfLines={2}
                          >
                            {complaint.title}
                          </Text>

                          <View style={styles.cardMeta}>
                            <View style={styles.metaItem}>
                              <Calendar size={14} color="#64748b" />
                              <Text style={[styles.metaText, { color: '#64748b' }]}>
                                {complaint.date}
                              </Text>
                            </View>
                            {complaint.evidence && (
                              <View style={styles.metaItem}>
                                <Tag size={14} color="#64748b" />
                                <Text style={[styles.metaText, { color: '#64748b' }]}>
                                  Evidence
                                </Text>
                              </View>
                            )}
                          </View>

                          <View style={styles.cardFooter}>
                            <View
                              style={[
                                styles.priorityBadge,
                                { backgroundColor: '#f1f5f9' },
                              ]}
                            >
                              <Text style={[styles.priorityText, { color: '#475569' }]}>
                                Case #{index + 1}
                              </Text>
                            </View>
                            <Eye size={18} color="#64748b" />
                          </View>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </>
      )}
      
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.foreground }]}>
                Complaint Details
              </Text>
              <Pressable onPress={handleCloseModal} style={styles.closeButton}>
                <X size={24} color={theme.colors.foreground} />
              </Pressable>
            </View>

            {complaintDetailsQuery.isLoading ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
              </View>
            ) : complaintDetailsQuery?.data ? (
              <ScrollView
          
        >
                <View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    ID
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                    {complaintDetailsQuery?.data?.id}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    Complaint ID
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                    {complaintDetailsQuery?.data?.complaintId}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    Tracking ID
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                    {complaintDetailsQuery?.data?.trackingId}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    Type
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                    {complaintDetailsQuery?.data?.type}
                  </Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    Status
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(complaintDetailsQuery?.data?.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: getStatusColor(complaintDetailsQuery?.data?.status) },
                      ]}
                    >
                      {getStatusLabel(complaintDetailsQuery?.data?.status)}
                    </Text>
                  </View>
                </View>

                {/*<View style={styles.detailSection}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    Date Submitted
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                    { complaintDetailsQuery.data.date?.toISOString().split("T")[0] }
                  </Text>
                </View>*/}

                {complaintDetailsQuery?.data?.description && (
                  <View style={styles.detailSection}>
                    <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                      Description
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                      {complaintDetailsQuery?.data?.description}
                    </Text>
                  </View>
                )}

                {complaintDetailsQuery?.data?.location && (
                  <View style={styles.detailSection}>
                    <View style={styles.detailWithIcon}>
                      <MapPin size={16} color={theme.colors.mutedForeground} />
                      <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                        Location
                      </Text>
                    </View>
                    <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                      {complaintDetailsQuery?.data?.location}
                    </Text>
                  </View>
                )}
              </ScrollView>
            ) : (
              <View style={styles.modalLoading}>
                <Text style={[styles.errorText, { color: theme.colors.destructive }]}>
                  Failed to load complaint details
                </Text>
              </View>
            )}
          </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 28,
    fontWeight: fontWeight.bold as any,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    padding: spacing.lg,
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
    fontWeight: fontWeight.medium as any,
  },
  boardScroll: {
    flex: 1,
  },
  boardContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    flexDirection: 'row',
  },
  column: {
    width: 300,
    marginRight: spacing.md,
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  columnHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  columnTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  countBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    minWidth: 24,
    alignItems: 'center',
  },
  countText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold as any,
  },
  cardsScroll: {
    flex: 1,
  },
  cardsContainer: {
    gap: spacing.sm,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardNumber: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    backgroundColor: '#f1f5f9',
    borderRadius: borderRadius.sm,
  },
  cardNumberText: {
    fontSize: 10,
    fontWeight: fontWeight.semibold as any,
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    lineHeight: 20,
  },
  cardMeta: {
    gap: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 11,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  priorityBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: fontWeight.medium as any,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    width: "100%",
  },

  modalContent: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
  },
  closeButton: {
    padding: spacing.xs,
  },
  modalScroll: {
    flex: 1,
  },
  modalLoading: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailSection: {
    marginBottom: spacing.lg,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: fontSize.base,
    lineHeight: 22,
  },
  detailWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
  },
  statusBadgeText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
  },
  errorText: {
    fontSize: fontSize.base,
  },
});

