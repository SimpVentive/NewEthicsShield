import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Stack } from 'expo-router';
import {
  Eye,
  EyeOff,
  Download,
  FileText,
  Shield,
  AlertTriangle,
  Clock,
  User,
  Camera,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type EventFilter = 'all' | 'unauthorized' | 'views' | 'downloads' | 'screenshots';

export default function AccessLogsScreen() {
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');
  const [page, setPage] = useState(1);

  const logsQuery = trpc.posh.confidentiality.getAccessLogs.useQuery({
    unauthorizedOnly: eventFilter === 'unauthorized' ? true : undefined,
    eventType:
      eventFilter === 'views'
        ? 'case_viewed'
        : eventFilter === 'downloads'
          ? 'document_downloaded'
          : eventFilter === 'screenshots'
            ? 'screenshot_attempted'
            : undefined,
    page,
    limit: 50,
  });

  const logs = logsQuery.data?.logs || [];
  const totalPages = logsQuery.data?.totalPages || 1;

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'case_viewed':
      case 'case_detail_accessed':
        return <Eye size={14} color="#3b82f6" />;
      case 'document_viewed':
        return <FileText size={14} color="#8b5cf6" />;
      case 'document_downloaded':
        return <Download size={14} color="#059669" />;
      case 'screenshot_attempted':
        return <Camera size={14} color="#dc2626" />;
      case 'unauthorized_access':
        return <AlertTriangle size={14} color="#dc2626" />;
      case 'identity_accessed':
        return <User size={14} color="#d97706" />;
      case 'declaration_signed':
        return <Shield size={14} color="#059669" />;
      default:
        return <Eye size={14} color="#6b7280" />;
    }
  };

  const getEventColor = (eventType: string, wasAuthorized: boolean) => {
    if (!wasAuthorized) return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' };
    switch (eventType) {
      case 'screenshot_attempted':
        return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' };
      case 'declaration_signed':
        return { bg: '#f0fdf4', border: '#bbf7d0', text: '#059669' };
      case 'document_downloaded':
        return { bg: '#eff6ff', border: '#bfdbfe', text: '#2563eb' };
      default:
        return { bg: '#fff', border: '#e5e7eb', text: '#374151' };
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Confidentiality Access Logs' }} />

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {[
            { key: 'all', label: 'All Events' },
            { key: 'unauthorized', label: 'Unauthorized' },
            { key: 'views', label: 'Case Views' },
            { key: 'downloads', label: 'Downloads' },
            { key: 'screenshots', label: 'Screenshots' },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                eventFilter === f.key && styles.filterChipActive,
              ]}
              onPress={() => {
                setEventFilter(f.key as EventFilter);
                setPage(1);
              }}
            >
              <Text
                style={[
                  styles.filterChipText,
                  eventFilter === f.key && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {logsQuery.isLoading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Loading access logs...</Text>
        </View>
      ) : logs.length === 0 ? (
        <View style={styles.centerContent}>
          <EyeOff size={48} color="#d1d5db" />
          <Text style={styles.emptyTitle}>No Access Logs</Text>
          <Text style={styles.emptyText}>No confidentiality access logs found.</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={logsQuery.isRefetching}
              onRefresh={() => logsQuery.refetch()}
            />
          }
        >
          <View style={styles.summaryBar}>
            <Text style={styles.summaryText}>
              {logsQuery.data?.total || 0} total events
              {eventFilter !== 'all' && ` (filtered: ${eventFilter})`}
            </Text>
          </View>

          {logs.map((log: any) => {
            const colors = getEventColor(log.eventType, log.wasAuthorized);
            return (
              <View
                key={log.id}
                style={[
                  styles.logCard,
                  {
                    backgroundColor: colors.bg,
                    borderLeftColor: colors.text,
                    borderLeftWidth: 3,
                  },
                ]}
              >
                <View style={styles.logHeader}>
                  <View style={styles.logEventRow}>
                    {getEventIcon(log.eventType)}
                    <Text style={[styles.logEventType, { color: colors.text }]}>
                      {log.eventType.replace(/_/g, ' ')}
                    </Text>
                  </View>
                  {!log.wasAuthorized && (
                    <View style={styles.unauthorizedBadge}>
                      <AlertTriangle size={10} color="#dc2626" />
                      <Text style={styles.unauthorizedText}>UNAUTHORIZED</Text>
                    </View>
                  )}
                </View>

                <View style={styles.logDetails}>
                  <View style={styles.logDetailRow}>
                    <User size={12} color="#6b7280" />
                    <Text style={styles.logDetailText}>
                      {log.userName} ({log.userRole})
                    </Text>
                  </View>
                  <View style={styles.logDetailRow}>
                    <FileText size={12} color="#6b7280" />
                    <Text style={styles.logDetailText}>
                      {log.resourceType}
                      {log.resourceId ? ` (${log.resourceId.substring(0, 8)}...)` : ''}
                    </Text>
                  </View>
                  <View style={styles.logDetailRow}>
                    <Shield size={12} color="#6b7280" />
                    <Text style={styles.logDetailText}>
                      Access Level: {log.accessLevel}
                    </Text>
                  </View>
                  <View style={styles.logDetailRow}>
                    <Clock size={12} color="#6b7280" />
                    <Text style={styles.logDetailText}>
                      {log.timestamp
                        ? new Date(log.timestamp).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })
                        : 'N/A'}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}

          <View style={styles.pagination}>
            <TouchableOpacity
              style={[styles.pageButton, page <= 1 && styles.pageButtonDisabled]}
              onPress={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
            >
              <Text style={styles.pageButtonText}>Previous</Text>
            </TouchableOpacity>
            <Text style={styles.pageInfo}>
              Page {page} of {totalPages}
            </Text>
            <TouchableOpacity
              style={[styles.pageButton, page >= totalPages && styles.pageButtonDisabled]}
              onPress={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
            >
              <Text style={styles.pageButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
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
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#1e40af',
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
  logCard: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    padding: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logEventType: {
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  unauthorizedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  unauthorizedText: {
    fontSize: 9,
    fontWeight: '700' as const,
    color: '#dc2626',
  },
  logDetails: {
    gap: 4,
  },
  logDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logDetailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
  },
  pageButtonDisabled: {
    opacity: 0.4,
  },
  pageButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
  },
  pageInfo: {
    fontSize: 13,
    color: '#6b7280',
  },
});
