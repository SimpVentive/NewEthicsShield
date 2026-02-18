import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Stack } from 'expo-router';
import {
  ShieldAlert,
  AlertTriangle,
  Eye,
  Clock,
  ChevronDown,
  CheckCircle,
  XCircle,
  Search,
  Filter,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type SeverityFilter = 'all' | 'low' | 'medium' | 'high' | 'critical';
type StatusFilter = 'all' | 'detected' | 'investigating' | 'confirmed' | 'resolved' | 'false_alarm';

export default function BreachAlertsScreen() {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [investigationNotes, setInvestigationNotes] = useState('');

  const alertsQuery = trpc.posh.confidentiality.getBreachAlerts.useQuery({
    severity: severityFilter === 'all' ? undefined : severityFilter,
    status: statusFilter === 'all' ? undefined : statusFilter,
    limit: 100,
  });

  const updateAlertMutation = trpc.posh.confidentiality.updateBreachAlert.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Alert status updated');
      alertsQuery.refetch();
      setShowDetailModal(false);
    },
    onError: (err) => Alert.alert('Error', err.message),
  });

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'critical':
        return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626', icon: '#dc2626' };
      case 'high':
        return { bg: '#fff7ed', border: '#fed7aa', text: '#ea580c', icon: '#ea580c' };
      case 'medium':
        return { bg: '#fffbeb', border: '#fde68a', text: '#d97706', icon: '#d97706' };
      case 'low':
        return { bg: '#f0fdf4', border: '#bbf7d0', text: '#16a34a', icon: '#16a34a' };
      default:
        return { bg: '#f9fafb', border: '#e5e7eb', text: '#6b7280', icon: '#6b7280' };
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'detected':
        return { bg: '#fef2f2', text: '#dc2626' };
      case 'investigating':
        return { bg: '#fffbeb', text: '#d97706' };
      case 'confirmed':
        return { bg: '#fff7ed', text: '#ea580c' };
      case 'resolved':
        return { bg: '#f0fdf4', text: '#16a34a' };
      case 'false_alarm':
        return { bg: '#f3f4f6', text: '#6b7280' };
      default:
        return { bg: '#f9fafb', text: '#6b7280' };
    }
  };

  const alerts = alertsQuery.data?.alerts || [];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Breach Alerts' }} />

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {(['all', 'critical', 'high', 'medium', 'low'] as SeverityFilter[]).map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.filterChip,
                severityFilter === s && styles.filterChipActive,
              ]}
              onPress={() => setSeverityFilter(s)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  severityFilter === s && styles.filterChipTextActive,
                ]}
              >
                {s === 'all' ? 'All Severity' : s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {(['all', 'detected', 'investigating', 'confirmed', 'resolved', 'false_alarm'] as StatusFilter[]).map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.filterChip,
                statusFilter === s && styles.filterChipActiveGreen,
              ]}
              onPress={() => setStatusFilter(s)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === s && styles.filterChipTextActive,
                ]}
              >
                {s === 'all' ? 'All Status' : s.replace(/_/g, ' ')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {alertsQuery.isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#dc2626" />
          <Text style={styles.loadingText}>Loading breach alerts...</Text>
        </View>
      ) : alerts.length === 0 ? (
        <View style={styles.centerContent}>
          <ShieldAlert size={48} color="#d1d5db" />
          <Text style={styles.emptyTitle}>No Breach Alerts</Text>
          <Text style={styles.emptyText}>No confidentiality breach alerts found for the selected filters.</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={alertsQuery.isRefetching}
              onRefresh={() => alertsQuery.refetch()}
            />
          }
        >
          <View style={styles.summaryBar}>
            <Text style={styles.summaryText}>{alerts.length} alert(s) found</Text>
          </View>

          {alerts.map((alert: any) => {
            const sevStyle = getSeverityStyle(alert.severity);
            const statStyle = getStatusStyle(alert.status);
            return (
              <TouchableOpacity
                key={alert.id}
                style={[styles.alertCard, { borderLeftColor: sevStyle.icon, borderLeftWidth: 4 }]}
                onPress={() => {
                  setSelectedAlert(alert);
                  setInvestigationNotes(alert.investigationNotes || '');
                  setShowDetailModal(true);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.alertHeader}>
                  <View style={[styles.severityBadge, { backgroundColor: sevStyle.bg }]}>
                    <AlertTriangle size={12} color={sevStyle.icon} />
                    <Text style={[styles.severityText, { color: sevStyle.text }]}>
                      {alert.severity.toUpperCase()}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statStyle.bg }]}>
                    <Text style={[styles.statusText, { color: statStyle.text }]}>
                      {alert.status.replace(/_/g, ' ')}
                    </Text>
                  </View>
                </View>

                <Text style={styles.alertDescription} numberOfLines={2}>
                  {alert.description}
                </Text>

                <View style={styles.alertMeta}>
                  <View style={styles.alertMetaItem}>
                    <Eye size={12} color="#6b7280" />
                    <Text style={styles.alertMetaText}>
                      {alert.triggeredBy?.name || 'Unknown'}
                    </Text>
                  </View>
                  <View style={styles.alertMetaItem}>
                    <Clock size={12} color="#6b7280" />
                    <Text style={styles.alertMetaText}>
                      {alert.createdAt
                        ? new Date(alert.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'N/A'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      <Modal visible={showDetailModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Breach Alert Detail</Text>

            {selectedAlert && (
              <ScrollView style={styles.modalScroll}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Severity</Text>
                  <View
                    style={[
                      styles.severityBadge,
                      { backgroundColor: getSeverityStyle(selectedAlert.severity).bg },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700' as const,
                        color: getSeverityStyle(selectedAlert.severity).text,
                      }}
                    >
                      {selectedAlert.severity.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Event Type</Text>
                  <Text style={styles.detailValue}>{selectedAlert.eventType}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Triggered By</Text>
                  <Text style={styles.detailValue}>{selectedAlert.triggeredBy?.name}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Case ID</Text>
                  <Text style={styles.detailValue}>{selectedAlert.caseId}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Description</Text>
                  <Text style={styles.detailValue}>{selectedAlert.description}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Investigation Notes</Text>
                  <TextInput
                    style={styles.notesInput}
                    multiline
                    numberOfLines={4}
                    value={investigationNotes}
                    onChangeText={setInvestigationNotes}
                    placeholder="Add investigation notes..."
                    placeholderTextColor="#9ca3af"
                  />
                </View>

                <Text style={styles.updateLabel}>Update Status</Text>
                <View style={styles.statusButtons}>
                  {['investigating', 'confirmed', 'resolved', 'false_alarm'].map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusButton,
                        {
                          backgroundColor: getStatusStyle(status).bg,
                          borderWidth: 1,
                          borderColor: getStatusStyle(status).text,
                        },
                      ]}
                      onPress={() => {
                        updateAlertMutation.mutate({
                          alertId: selectedAlert.id,
                          status: status as any,
                          notes: investigationNotes || undefined,
                        });
                      }}
                    >
                      {updateAlertMutation.isPending ? (
                        <ActivityIndicator size="small" color={getStatusStyle(status).text} />
                      ) : (
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '600' as const,
                            color: getStatusStyle(status).text,
                            textTransform: 'capitalize' as const,
                          }}
                        >
                          {status.replace(/_/g, ' ')}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            )}

            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowDetailModal(false)}
            >
              <Text style={styles.closeModalText}>Close</Text>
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
    backgroundColor: '#f8fafc',
  },
  filterBar: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 6,
  },
  filterScroll: {
    paddingHorizontal: 12,
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#fef2f2',
    borderColor: '#dc2626',
  },
  filterChipActiveGreen: {
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6b7280',
    textTransform: 'capitalize' as const,
  },
  filterChipTextActive: {
    color: '#1f2937',
    fontWeight: '600' as const,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#6b7280',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#374151',
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center' as const,
  },
  list: {
    flex: 1,
  },
  summaryBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  summaryText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500' as const,
  },
  alertCard: {
    marginHorizontal: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  severityText: {
    fontSize: 11,
    fontWeight: '700' as const,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  alertDescription: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 19,
    marginBottom: 8,
  },
  alertMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alertMetaText: {
    fontSize: 11,
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#1f2937',
    marginBottom: 16,
  },
  modalScroll: {
    maxHeight: 400,
  },
  detailRow: {
    marginBottom: 14,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#6b7280',
    marginBottom: 4,
    textTransform: 'uppercase' as const,
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: '#1f2937',
    minHeight: 80,
    textAlignVertical: 'top' as const,
  },
  updateLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 8,
    marginTop: 4,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  statusButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  closeModalButton: {
    marginTop: 8,
    alignItems: 'center',
    paddingVertical: 10,
  },
  closeModalText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
});
