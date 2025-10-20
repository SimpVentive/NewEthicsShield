import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Users, Plus, Search, MoreVertical, Shield, Mail, Phone, Upload, Gavel, ClipboardList, ChevronLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/lib/trpc';

type TabType = 'employees' | 'investigators' | 'committees' | 'auditors';

export default function UserManagement() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('employees');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string | undefined>();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'investigator' as const,
    department: '',
    phone: '',
    mfaEnabled: false,
  });

  const usersQuery = trpc.admin.users.list.useQuery({
    role: filterRole as any,
    search: search || undefined,
    page: 1,
    limit: 20,
  });

  const createUserMutation = trpc.admin.users.create.useMutation({
    onSuccess: () => {
      setShowCreateModal(false);
      setNewUser({
        name: '',
        email: '',
        role: 'investigator',
        department: '',
        phone: '',
        mfaEnabled: false,
      });
      usersQuery.refetch();
    },
  });

  const handleCreateUser = () => {
    createUserMutation.mutate(newUser);
  };

  const roleColors: Record<string, string> = {
    admin: '#ef4444',
    investigator: '#3b82f6',
    committee_member: '#8b5cf6',
    auditor: '#10b981',
    complainant: '#6b7280',
    respondent: '#f59e0b',
  };

  const roleLabels: Record<string, string> = {
    admin: 'Admin',
    investigator: 'Investigator',
    committee_member: 'Committee',
    auditor: 'Auditor',
    complainant: 'Complainant',
    respondent: 'Respondent',
  };

  const tabs = [
    { id: 'employees' as TabType, label: 'Employees', icon: Users, count: 1247 },
    { id: 'investigators' as TabType, label: 'Investigators', icon: Search, count: 15 },
    { id: 'committees' as TabType, label: 'Committees', icon: Gavel, count: 8 },
    { id: 'auditors' as TabType, label: 'Auditors', icon: ClipboardList, count: 5 },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'User Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/(admin)/dashboard' as any)} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <tab.icon size={20} color={activeTab === tab.id ? '#ffffff' : '#6b7280'} />
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                {tab.label}
              </Text>
              <View style={[styles.tabBadge, activeTab === tab.id && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, activeTab === tab.id && styles.tabBadgeTextActive]}>
                  {tab.count}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${activeTab}...`}
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => {
            if (activeTab === 'employees') {
              Alert.alert('Bulk Upload', 'This would open bulk upload interface');
            } else {
              setShowCreateModal(true);
            }
          }}
        >
          {activeTab === 'employees' ? (
            <><Upload size={20} color="#ffffff" /><Text style={styles.createButtonText}>Bulk Upload</Text></>
          ) : (
            <><Plus size={20} color="#ffffff" /><Text style={styles.createButtonText}>Add New</Text></>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity
            style={[styles.filterChip, !filterRole && styles.filterChipActive]}
            onPress={() => setFilterRole(undefined)}
          >
            <Text style={[styles.filterChipText, !filterRole && styles.filterChipTextActive]}>All</Text>
          </TouchableOpacity>
          {Object.keys(roleLabels).map((role) => (
            <TouchableOpacity
              key={role}
              style={[styles.filterChip, filterRole === role && styles.filterChipActive]}
              onPress={() => setFilterRole(role)}
            >
              <Text style={[styles.filterChipText, filterRole === role && styles.filterChipTextActive]}>
                {roleLabels[role]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {usersQuery.isLoading && (
          <Text style={styles.loadingText}>Loading users...</Text>
        )}

        {usersQuery.data?.users.map((user) => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userHeader}>
              <View style={styles.userAvatar}>
                <Users size={24} color="#1e3a8a" />
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user.name}</Text>
                <View style={styles.userMeta}>
                  <Mail size={12} color="#6b7280" />
                  <Text style={styles.userEmail}>{user.email}</Text>
                </View>
                {user.phone && (
                  <View style={styles.userMeta}>
                    <Phone size={12} color="#6b7280" />
                    <Text style={styles.userPhone}>{user.phone}</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.menuButton}>
                <MoreVertical size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.userDetails}>
              <View style={[styles.roleBadge, { backgroundColor: `${roleColors[user.role]}15` }]}>
                <Shield size={14} color={roleColors[user.role]} />
                <Text style={[styles.roleText, { color: roleColors[user.role] }]}>
                  {roleLabels[user.role]}
                </Text>
              </View>

              {user.department && (
                <Text style={styles.departmentText}>{user.department}</Text>
              )}

              <View style={styles.statusContainer}>
                <View style={[styles.statusDot, { backgroundColor: user.status === 'active' ? '#10b981' : '#ef4444' }]} />
                <Text style={styles.statusText}>{user.status}</Text>
              </View>

              {user.mfaEnabled && (
                <View style={styles.mfaBadge}>
                  <Shield size={12} color="#10b981" />
                  <Text style={styles.mfaText}>MFA</Text>
                </View>
              )}
            </View>

            {user.lastLogin && (
              <Text style={styles.lastLoginText}>
                Last login: {new Date(user.lastLogin).toLocaleDateString()}
              </Text>
            )}
          </View>
        ))}

        {usersQuery.data && usersQuery.data.users.length === 0 && (
          <View style={styles.emptyState}>
            <Users size={48} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No users found</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New User</Text>

            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={newUser.name}
              onChangeText={(text) => setNewUser({ ...newUser, name: text })}
              placeholderTextColor="#9ca3af"
            />

            <TextInput
              style={styles.input}
              placeholder="Email"
              value={newUser.email}
              onChangeText={(text) => setNewUser({ ...newUser, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9ca3af"
            />

            <TextInput
              style={styles.input}
              placeholder="Department (optional)"
              value={newUser.department}
              onChangeText={(text) => setNewUser({ ...newUser, department: text })}
              placeholderTextColor="#9ca3af"
            />

            <TextInput
              style={styles.input}
              placeholder="Phone (optional)"
              value={newUser.phone}
              onChangeText={(text) => setNewUser({ ...newUser, phone: text })}
              keyboardType="phone-pad"
              placeholderTextColor="#9ca3af"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleCreateUser}
                disabled={createUserMutation.isPending || !newUser.name || !newUser.email}
              >
                <Text style={styles.submitButtonText}>
                  {createUserMutation.isPending ? 'Creating...' : 'Create User'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  tabsContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#1e3a8a',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  tabBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: '#e5e7eb',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  tabBadgeTextActive: {
    color: '#ffffff',
  },
  header: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: '#1f2937',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600' as any,
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#1e3a8a',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500' as any,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  userCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  userHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#1e3a8a',
    marginBottom: 4,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  userEmail: {
    fontSize: 13,
    color: '#6b7280',
  },
  userPhone: {
    fontSize: 13,
    color: '#6b7280',
  },
  menuButton: {
    padding: 4,
  },
  userDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600' as any,
  },
  departmentText: {
    fontSize: 12,
    color: '#6b7280',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  mfaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#d1fae5',
    borderRadius: 6,
    gap: 4,
  },
  mfaText: {
    fontSize: 12,
    fontWeight: '600' as any,
    color: '#10b981',
  },
  lastLoginText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 15,
    marginTop: 32,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#1e3a8a',
    marginBottom: 20,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1f2937',
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#ffffff',
  },
});
