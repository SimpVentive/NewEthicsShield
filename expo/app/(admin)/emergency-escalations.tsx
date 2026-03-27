import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  Dimensions,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  AlertTriangle,
  Shield,
  Clock,
  CheckCircle,
  Siren,
  Lock,
  Users,
  MapPin,
  ChevronRight,
  X,
  Radio,
  Eye,
  Bell,
  Zap,
  ShieldAlert,
  Timer,
  PhoneCall,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type StatusFilter = 'all' | 'triggered' | 'acknowledged' | 'in_progress' | 'contained' | 'resolved' | 'closed';
type SeverityFilter = 'all' | 'critical' | 'high';

interface EscalationItem {
  id: string;
  escalationRef: string;
  caseId: string;
  caseType: string;
  severity: string;
  triggerReason: string;
  autoTriggered: boolean;
  notifyRoles: string[];
  emergencyServicesFlag: boolean;
  lockEvidence: boolean;
  slaHours: number;
  slaDeadline: string;
  status: string;
  incidentLocation: string | null;
  riskDescription: string | null;
  hoursElapsed: number;
  hoursRemaining: number;
  slaBreach: boolean;
  notificationsRead: number;
  notificationsTotal: number;
  createdAt: string;
}

export default function EmergencyEscalationsScreen() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [selectedEscalation, setSelectedEscalation] = useState<string | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateNotes, setUpdateNotes] = useState('');
  const [updateStatus, setUpdateStatus] = useState<string>('');
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const { data, isLoading, refetch } = trpc.emergency.listEscalations.useQuery({
    status: statusFilter === 'all' ? 'all' : statusFilter,
    severity: severityFilter === 'all' ? 'all' : severityFilter,
    page: 1,
    limit: 50,
  });

  const updateMutation = trpc.emergency.updateEscalationStatus.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Escalation status updated');
      setShowUpdateModal(false);
      setUpdateNotes('');
      setSelectedEscalation(null);
      refetch();
    },
    onError: (err) => {
      Alert.alert('Error', err.message);
    },
  });

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  const handleUpdateStatus = useCallback(() => {
    if (!selectedEscalation || !updateStatus) return;
    updateMutation.mutate({
      escalationId: selectedEscalation,
      status: updateStatus as any,
      notes: updateNotes || undefined,
    });
  }, [selectedEscalation, updateStatus, updateNotes, updateMutation]);

  const openUpdateModal = useCallback((escalationId: string, currentStatus: string) => {
    setSelectedEscalation(escalationId);
    const nextStatusMap: Record<string, string> = {
      triggered: 'acknowledged',
      acknowledged: 'in_progress',
      in_progress: 'contained',
      contained: 'resolved',
      resolved: 'closed',
    };
    setUpdateStatus(nextStatusMap[currentStatus] || 'acknowledged');
    setShowUpdateModal(true);
  }, []);

  const getSeverityConfig = (severity: string) => {
    if (severity === 'critical') {
      return { bg: '#dc2626', text: '#ffffff', label: 'CRITICAL', icon: Zap };
    }
    return { bg: '#f59e0b', text: '#ffffff', label: 'HIGH', icon: AlertTriangle };
  };

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string }> = {
      triggered: { bg: '#dc2626', text: '#ffffff', label: 'TRIGGERED' },
      acknowledged: { bg: '#2563eb', text: '#ffffff', label: 'ACKNOWLEDGED' },
      in_progress: { bg: '#d97706', text: '#ffffff', label: 'IN PROGRESS' },
      contained: { bg: '#0891b2', text: '#ffffff', label: 'CONTAINED' },
      resolved: { bg: '#059669', text: '#ffffff', label: 'RESOLVED' },
      closed: { bg: '#6b7280', text: '#ffffff', label: 'CLOSED' },
    };
    return configs[status] || { bg: '#6b7280', text: '#ffffff', label: status.toUpperCase() };
  };

  const formatTimeRemaining = (hours: number) => {
    if (hours < 0) {
      const absHours = Math.abs(hours);
      if (absHours >= 24) return `${Math.floor(absHours / 24)}d ${absHours % 24}h OVERDUE`;
      return `${absHours}h OVERDUE`;
    }
    if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h left`;
    return `${hours}h left`;
  };

  const getRoleName = (role: string) => {
    const names: Record<string, string> = {
      ehs_head: 'EHS Head',
      plant_head: 'Plant Head',
      security: 'Security',
      hr_head: 'HR Head',
      legal: 'Legal',
      ceo: 'CEO',
      external_agency: 'External Agency',
    };
    return names[role] || role;
  };

  const statusOptions: { label: string; value: StatusFilter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Triggered', value: 'triggered' },
    { label: 'Acknowledged', value: 'acknowledged' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Contained', value: 'contained' },
    { label: 'Resolved', value: 'resolved' },
  ];

  const activeEscalations = data?.escalations.filter(
    (e: EscalationItem) => ['triggered', 'acknowledged', 'in_progress'].includes(e.status)
  ) || [];

  const hasBreachedSLA = data?.summary.breachedSLA ? data.summary.breachedSLA > 0 : false;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Emergency Escalations',
          headerShown: true,
          headerStyle: { backgroundColor: '#7f1d1d' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' as const },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      {hasBreachedSLA && (
        <Animated.View style={[styles.breachBanner, { transform: [{ scale: pulseAnim }] }]}>
          <Siren size={20} color="#ffffff" />
          <Text style={styles.breachBannerText}>
            {data?.summary.breachedSLA} SLA BREACH{(data?.summary.breachedSLA ?? 0) > 1 ? 'ES' : ''} — IMMEDIATE ACTION REQUIRED
          </Text>
        </Animated.View>
      )}

      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, styles.summaryCardActive]}>
          <ShieldAlert size={20} color="#dc2626" />
          <Text style={styles.summaryCardValue}>{data?.summary.active || 0}</Text>
          <Text style={styles.summaryCardLabel}>Active</Text>
        </View>
        <View style={[styles.summaryCard, styles.summaryCardBreach]}>
          <Timer size={20} color="#f59e0b" />
          <Text style={styles.summaryCardValue}>{data?.summary.breachedSLA || 0}</Text>
          <Text style={styles.summaryCardLabel}>SLA Breach</Text>
        </View>
        <View style={styles.summaryCard}>
          <Shield size={20} color="#059669" />
          <Text style={styles.summaryCardValue}>{data?.summary.total || 0}</Text>
          <Text style={styles.summaryCardLabel}>Total</Text>
        </View>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {statusOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.filterChip, statusFilter === opt.value && styles.filterChipActive]}
              onPress={() => setStatusFilter(opt.value)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, statusFilter === opt.value && styles.filterChipTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.severityToggle}>
          {(['all', 'critical', 'high'] as SeverityFilter[]).map((sev) => (
            <TouchableOpacity
              key={sev}
              style={[
                styles.sevChip,
                severityFilter === sev && (sev === 'critical' ? styles.sevChipCritical : sev === 'high' ? styles.sevChipHigh : styles.sevChipAll),
              ]}
              onPress={() => setSeverityFilter(sev)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.sevChipText,
                  severityFilter === sev && styles.sevChipTextActive,
                ]}
              >
                {sev === 'all' ? 'All' : sev.charAt(0).toUpperCase() + sev.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#dc2626" />
          <Text style={styles.loadingText}>Loading escalations...</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {data?.escalations.map((escalation: EscalationItem) => {
            const sevConfig = getSeverityConfig(escalation.severity);
            const statusConfig = getStatusConfig(escalation.status);
            const SevIcon = sevConfig.icon;
            const isActive = ['triggered', 'acknowledged', 'in_progress'].includes(escalation.status);

            return (
              <TouchableOpacity
                key={escalation.id}
                style={[
                  styles.escalationCard,
                  escalation.slaBreach && styles.escalationCardBreach,
                  escalation.status === 'triggered' && styles.escalationCardTriggered,
                ]}
                onPress={() => openUpdateModal(escalation.id, escalation.status)}
                activeOpacity={0.7}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.cardTopLeft}>
                    <View style={[styles.severityBadge, { backgroundColor: sevConfig.bg }]}>
                      <SevIcon size={12} color={sevConfig.text} />
                      <Text style={[styles.severityBadgeText, { color: sevConfig.text }]}>{sevConfig.label}</Text>
                    </View>
                    {escalation.autoTriggered && (
                      <View style={styles.autoTag}>
                        <Radio size={10} color="#6366f1" />
                        <Text style={styles.autoTagText}>AUTO</Text>
                      </View>
                    )}
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: statusConfig.text }]}>{statusConfig.label}</Text>
                  </View>
                </View>

                <View style={styles.cardRefRow}>
                  <Text style={styles.escalationRef}>{escalation.escalationRef}</Text>
                  <Text style={styles.caseRef}>Case: {escalation.caseId}</Text>
                </View>

                <Text style={styles.triggerReason} numberOfLines={2}>
                  {escalation.triggerReason}
                </Text>

                {escalation.incidentLocation && (
                  <View style={styles.locationRow}>
                    <MapPin size={13} color="#6b7280" />
                    <Text style={styles.locationText}>{escalation.incidentLocation}</Text>
                  </View>
                )}

                <View style={styles.cardIndicators}>
                  <View style={[
                    styles.slaIndicator,
                    escalation.slaBreach ? styles.slaIndicatorBreach : isActive ? styles.slaIndicatorActive : styles.slaIndicatorOk,
                  ]}>
                    <Clock size={13} color={escalation.slaBreach ? '#dc2626' : isActive ? '#d97706' : '#059669'} />
                    <Text style={[
                      styles.slaText,
                      { color: escalation.slaBreach ? '#dc2626' : isActive ? '#d97706' : '#059669' },
                    ]}>
                      {formatTimeRemaining(escalation.hoursRemaining)}
                    </Text>
                  </View>

                  {escalation.lockEvidence && (
                    <View style={styles.lockBadge}>
                      <Lock size={11} color="#7c3aed" />
                      <Text style={styles.lockText}>Evidence Locked</Text>
                    </View>
                  )}

                  {escalation.emergencyServicesFlag && (
                    <View style={styles.emergencyBadge}>
                      <PhoneCall size={11} color="#dc2626" />
                      <Text style={styles.emergencyText}>Emergency</Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.rolesRow}>
                    <Users size={13} color="#6b7280" />
                    <Text style={styles.rolesText} numberOfLines={1}>
                      {escalation.notifyRoles.map(getRoleName).join(', ')}
                    </Text>
                  </View>
                  <View style={styles.notifCount}>
                    <Bell size={12} color="#6b7280" />
                    <Text style={styles.notifText}>{escalation.notificationsRead}/{escalation.notificationsTotal}</Text>
                  </View>
                </View>

                <View style={styles.cardTimestamp}>
                  <Text style={styles.timestampText}>
                    {new Date(escalation.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <View style={styles.viewDetailRow}>
                    <Text style={styles.viewDetailText}>Update Status</Text>
                    <ChevronRight size={14} color="#3b82f6" />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}

          {(!data?.escalations || data.escalations.length === 0) && (
            <View style={styles.emptyState}>
              <Shield size={48} color="#d1d5db" />
              <Text style={styles.emptyTitle}>No Escalations Found</Text>
              <Text style={styles.emptySubtitle}>
                {statusFilter !== 'all' || severityFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'No emergency escalations have been triggered yet'}
              </Text>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      <Modal
        visible={showUpdateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUpdateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Escalation</Text>
              <TouchableOpacity onPress={() => setShowUpdateModal(false)}>
                <X size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>New Status</Text>
            <View style={styles.statusOptionsRow}>
              {['acknowledged', 'in_progress', 'contained', 'resolved', 'closed'].map((s) => {
                const config = getStatusConfig(s);
                return (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.statusOption,
                      updateStatus === s && { backgroundColor: config.bg },
                    ]}
                    onPress={() => setUpdateStatus(s)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.statusOptionText,
                      updateStatus === s && { color: '#ffffff' },
                    ]}>
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalLabel}>Notes</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Add notes about this status update..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={4}
              value={updateNotes}
              onChangeText={setUpdateNotes}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.updateButton, updateMutation.isPending && styles.updateButtonDisabled]}
              onPress={handleUpdateStatus}
              disabled={updateMutation.isPending}
              activeOpacity={0.7}
            >
              {updateMutation.isPending ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.updateButtonText}>Update Status</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf5f5',
  },
  breachBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#dc2626',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  breachBannerText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800' as const,
    letterSpacing: 0.5,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#fee2e2',
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 4,
  },
  summaryCardActive: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  summaryCardBreach: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  summaryCardValue: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: '#111827',
  },
  summaryCardLabel: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  filtersContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    gap: 8,
  },
  filterScroll: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#7f1d1d',
    borderColor: '#7f1d1d',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  severityToggle: {
    flexDirection: 'row',
    gap: 8,
  },
  sevChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  sevChipAll: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  sevChipCritical: {
    backgroundColor: '#dc2626',
    borderColor: '#dc2626',
  },
  sevChipHigh: {
    backgroundColor: '#f59e0b',
    borderColor: '#f59e0b',
  },
  sevChipText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  sevChipTextActive: {
    color: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  escalationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#e5e7eb',
  },
  escalationCardBreach: {
    borderLeftColor: '#dc2626',
    backgroundColor: '#fffbfb',
  },
  escalationCardTriggered: {
    borderLeftColor: '#dc2626',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  severityBadgeText: {
    fontSize: 10,
    fontWeight: '800' as const,
    letterSpacing: 0.5,
  },
  autoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#eef2ff',
  },
  autoTagText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: '#6366f1',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
    letterSpacing: 0.3,
  },
  cardRefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  escalationRef: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#111827',
  },
  caseRef: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6b7280',
  },
  triggerReason: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 19,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  locationText: {
    fontSize: 12,
    color: '#6b7280',
  },
  cardIndicators: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  slaIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  slaIndicatorBreach: {
    backgroundColor: '#fef2f2',
  },
  slaIndicatorActive: {
    backgroundColor: '#fffbeb',
  },
  slaIndicatorOk: {
    backgroundColor: '#ecfdf5',
  },
  slaText: {
    fontSize: 11,
    fontWeight: '700' as const,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#f5f3ff',
  },
  lockText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#7c3aed',
  },
  emergencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
  },
  emergencyText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#dc2626',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    marginBottom: 8,
  },
  rolesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  rolesText: {
    fontSize: 11,
    color: '#6b7280',
    flex: 1,
  },
  notifCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  notifText: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '600' as const,
  },
  cardTimestamp: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestampText: {
    fontSize: 11,
    color: '#9ca3af',
  },
  viewDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#3b82f6',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#9ca3af',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
  },
  statusOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  statusOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statusOptionText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 100,
    marginBottom: 20,
  },
  updateButton: {
    backgroundColor: '#7f1d1d',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  updateButtonDisabled: {
    opacity: 0.6,
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#ffffff',
  },
});
