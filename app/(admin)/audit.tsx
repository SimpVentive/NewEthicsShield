import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Search, Filter, Calendar, User, Eye, Edit, Trash2, Plus } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

export default function AuditTrail() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = trpc.admin.audit.getLogs.useQuery({
    action: actionFilter,
    page: 1,
    limit: 50,
  });

  const filteredLogs = data?.logs.filter((log) =>
    log.userName.toLowerCase().includes(searchText.toLowerCase()) ||
    log.action.toLowerCase().includes(searchText.toLowerCase()) ||
    log.resource.toLowerCase().includes(searchText.toLowerCase())
  );

  const getActionIcon = (action: string) => {
    switch (action.toUpperCase()) {
      case 'READ':
      case 'VIEW':
        return Eye;
      case 'UPDATE':
      case 'EDIT':
        return Edit;
      case 'DELETE':
        return Trash2;
      case 'CREATE':
        return Plus;
      default:
        return Edit;
    }
  };

  const getActionColor = (action: string) => {
    switch (action.toUpperCase()) {
      case 'READ':
      case 'VIEW':
        return '#3b82f6';
      case 'UPDATE':
      case 'EDIT':
        return '#f59e0b';
      case 'DELETE':
        return '#ef4444';
      case 'CREATE':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Audit Trail',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/(admin)/dashboard' as any)}
              style={{ marginLeft: 16 }}
            >
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search audit logs..."
            placeholderTextColor="#9ca3af"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
          activeOpacity={0.7}
        >
          <Filter size={20} color={showFilters ? '#ffffff' : '#6b7280'} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <Text style={styles.filterLabel}>Action Type</Text>
          <View style={styles.filterOptions}>
            {[
              { label: 'All', value: undefined },
              { label: 'Create', value: 'CREATE' },
              { label: 'Read', value: 'READ' },
              { label: 'Update', value: 'UPDATE' },
              { label: 'Delete', value: 'DELETE' },
            ].map((option) => (
              <TouchableOpacity
                key={option.label}
                style={[
                  styles.filterChip,
                  actionFilter === option.value && styles.filterChipActive,
                ]}
                onPress={() => setActionFilter(option.value)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    actionFilter === option.value && styles.filterChipTextActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <>
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{data?.logs.length || 0}</Text>
              <Text style={styles.statLabel}>Total Logs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#3b82f6' }]}>
                {data?.logs.filter((l) => l.action === 'READ').length || 0}
              </Text>
              <Text style={styles.statLabel}>Read</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>
                {data?.logs.filter((l) => l.action === 'UPDATE').length || 0}
              </Text>
              <Text style={styles.statLabel}>Updates</Text>
            </View>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {filteredLogs?.map((log) => {
              const ActionIcon = getActionIcon(log.action);
              const actionColor = getActionColor(log.action);

              return (
                <View key={log.id} style={styles.logCard}>
                  <View style={styles.logHeader}>
                    <View style={[styles.actionIcon, { backgroundColor: `${actionColor}15` }]}>
                      <ActionIcon size={18} color={actionColor} />
                    </View>
                    <View style={styles.logHeaderText}>
                      <Text style={styles.logAction}>{log.action}</Text>
                      <Text style={styles.logResource}>{log.resource}</Text>
                    </View>
                    <View style={[styles.actionBadge, { backgroundColor: `${actionColor}15` }]}>
                      <Text style={[styles.actionBadgeText, { color: actionColor }]}>
                        {log.action}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.logInfo}>
                    <View style={styles.infoRow}>
                      <User size={14} color="#6b7280" />
                      <Text style={styles.infoText}>{log.userName}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Calendar size={14} color="#6b7280" />
                      <Text style={styles.infoText}>
                        {new Date(log.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                  </View>

                  {log.resourceId && (
                    <View style={styles.logDetails}>
                      <Text style={styles.logDetailsLabel}>Resource ID:</Text>
                      <Text style={styles.logDetailsValue}>{log.resourceId}</Text>
                    </View>
                  )}

                  {log.ipAddress && (
                    <View style={styles.logFooter}>
                      <Text style={styles.ipAddress}>IP: {log.ipAddress}</Text>
                    </View>
                  )}
                </View>
              );
            })}

            {filteredLogs?.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No audit logs found</Text>
                <Text style={styles.emptyStateSubtext}>
                  Try adjusting your filters or search criteria
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 10,
  },
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  filtersPanel: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#374151',
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500' as any,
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
    gap: 12,
  },
  logCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logHeaderText: {
    flex: 1,
  },
  logAction: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
  },
  logResource: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  actionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: '700' as any,
  },
  logInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  logDetails: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  logDetailsLabel: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  logDetailsValue: {
    fontSize: 12,
    color: '#111827',
  },
  logFooter: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 8,
  },
  ipAddress: {
    fontSize: 11,
    color: '#9ca3af',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#6b7280',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
