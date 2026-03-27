import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Users, Plus, Search, Mail, Phone, ChevronLeft, Briefcase, Calendar, X } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/lib/trpc';

type User = {
  id: string;
  employeeId?: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  department?: string;
  designation?: string;
  status: 'active' | 'inactive';
  mfaEnabled: boolean;
  createdAt: string;
};

export default function UserManagement() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const [newUser, setNewUser] = useState({
    employeeId: '',
    name: '',
    email: '',
    phone: '',
    role: 'employee' as 'employee' | 'contractor' | 'ex-employee' | 'customer' | 'supplier' | 'vendor' | 'icc_member' | 'presiding_officer' | 'admin' | 'ceo' | 'chro' | 'legal' | 'case_manager',
    department: '',
    designation: '',
  });

  const usersQuery = trpc.admin.users.list.useQuery({
    search,
    page: 1,
    limit: 100,
  });

  const createUserMutation = trpc.admin.users.create.useMutation({
    onSuccess: (data) => {
      Alert.alert(
        'Success', 
        data.message,
        [{ text: 'OK' }]
      );
      setShowCreateModal(false);
      setNewUser({
        employeeId: '',
        name: '',
        email: '',
        phone: '',
        role: 'employee',
        department: '',
        designation: '',
      });
      usersQuery.refetch();
    },
    onError: (error) => {
      Alert.alert('Error', error.message);
    },
  });

  const handleCreateUser = () => {
    if (!newUser.name || !newUser.email) {
      Alert.alert('Error', 'Please fill all required fields (Name, Email)');
      return;
    }

    createUserMutation.mutate({
      name: newUser.name,
      email: newUser.email,
      employeeId: newUser.employeeId || undefined,
      phone: newUser.phone || undefined,
      role: newUser.role,
      department: newUser.department || undefined,
      designation: newUser.designation || undefined,
      mfaEnabled: false,
    });
  };

  const roleOptions: {value: typeof newUser.role; label: string}[] = [
    { value: 'employee', label: 'Employee' },
    { value: 'contractor', label: 'Contractor' },
    { value: 'ex-employee', label: 'Ex-Employee' },
    { value: 'customer', label: 'Customer' },
    { value: 'supplier', label: 'Supplier' },
    { value: 'vendor', label: 'Vendor' },
    { value: 'icc_member', label: 'ICC Member' },
    { value: 'presiding_officer', label: 'Presiding Officer' },
    { value: 'admin', label: 'Admin' },
    { value: 'ceo', label: 'CEO' },
    { value: 'chro', label: 'CHRO' },
    { value: 'legal', label: 'Legal' },
    { value: 'case_manager', label: 'Case Manager' },
  ];

  const filteredUsers = usersQuery.data?.users || [];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'User Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/(admin)/admin-dashboard' as any)} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users by name, email, or employee ID..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Plus size={20} color="#ffffff" />
          <Text style={styles.createButtonText}>Add User</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {usersQuery.isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1e3a8a" />
            <Text style={styles.loadingText}>Loading users...</Text>
          </View>
        )}

        {usersQuery.error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error loading users</Text>
            <Text style={styles.errorSubtext}>{usersQuery.error.message}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => usersQuery.refetch()}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {!usersQuery.isLoading && !usersQuery.error && filteredUsers.length === 0 && (
          <View style={styles.emptyContainer}>
            <Users size={48} color="#9ca3af" />
            <Text style={styles.emptyText}>No users found</Text>
            <Text style={styles.emptySubtext}>
              {search ? 'Try a different search term' : 'Add your first user to get started'}
            </Text>
          </View>
        )}

        {filteredUsers.map((user) => (
          <View key={user.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.avatar}>
                <Users size={24} color="#1e3a8a" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{user.name}</Text>
                <Text style={styles.cardSubtext}>
                  {user.employeeId ? `${user.employeeId} • ` : ''}{user.role}
                </Text>
              </View>
              <View style={[
                styles.statusBadge, 
                { backgroundColor: user.status === 'active' ? '#d1fae5' : '#fee2e2' }
              ]}>
                <View style={[
                  styles.statusDot, 
                  { backgroundColor: user.status === 'active' ? '#10b981' : '#ef4444' }
                ]} />
                <Text style={[
                  styles.statusText, 
                  { color: user.status === 'active' ? '#10b981' : '#ef4444' }
                ]}>
                  {user.status}
                </Text>
              </View>
            </View>
            
            <View style={styles.cardDetails}>
              {user.designation && (
                <View style={styles.detailRow}>
                  <Briefcase size={14} color="#6b7280" />
                  <Text style={styles.detailText}>
                    {user.designation}
                    {user.department ? ` - ${user.department}` : ''}
                  </Text>
                </View>
              )}
              <View style={styles.detailRow}>
                <Mail size={14} color="#6b7280" />
                <Text style={styles.detailText}>{user.email}</Text>
              </View>
              {user.phone && (
                <View style={styles.detailRow}>
                  <Phone size={14} color="#6b7280" />
                  <Text style={styles.detailText}>{user.phone}</Text>
                </View>
              )}
              <View style={styles.detailRow}>
                <Calendar size={14} color="#6b7280" />
                <Text style={styles.detailText}>
                  Created: {new Date(user.createdAt).toLocaleDateString('en-IN')}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add User</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <TextInput 
                style={styles.input} 
                placeholder="Full Name*" 
                value={newUser.name} 
                onChangeText={(text) => setNewUser({ ...newUser, name: text })} 
                placeholderTextColor="#9ca3af" 
              />
              <TextInput 
                style={styles.input} 
                placeholder="Email*" 
                value={newUser.email} 
                onChangeText={(text) => setNewUser({ ...newUser, email: text })} 
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9ca3af" 
              />
              <TextInput 
                style={styles.input} 
                placeholder="Employee ID (optional)" 
                value={newUser.employeeId} 
                onChangeText={(text) => setNewUser({ ...newUser, employeeId: text })} 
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
              <TextInput 
                style={styles.input} 
                placeholder="Department (optional)" 
                value={newUser.department} 
                onChangeText={(text) => setNewUser({ ...newUser, department: text })} 
                placeholderTextColor="#9ca3af" 
              />
              <TextInput 
                style={styles.input} 
                placeholder="Designation (optional)" 
                value={newUser.designation} 
                onChangeText={(text) => setNewUser({ ...newUser, designation: text })} 
                placeholderTextColor="#9ca3af" 
              />

              <Text style={styles.sectionLabel}>Role*:</Text>
              <View style={styles.roleContainer}>
                {roleOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.roleButton,
                      newUser.role === option.value && styles.roleButtonSelected
                    ]}
                    onPress={() => setNewUser({ ...newUser, role: option.value })}
                  >
                    <Text style={[
                      styles.roleButtonText,
                      newUser.role === option.value && styles.roleButtonTextSelected
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => setShowCreateModal(false)}
                disabled={createUserMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.submitButton,
                  createUserMutation.isPending && styles.submitButtonDisabled
                ]} 
                onPress={handleCreateUser}
                disabled={createUserMutation.isPending}
              >
                {createUserMutation.isPending ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.submitButtonText}>Create User</Text>
                )}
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
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#6b7280',
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e3a8a',
    marginBottom: 2,
  },
  cardSubtext: {
    fontSize: 13,
    color: '#6b7280',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  cardDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6b7280',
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e3a8a',
  },
  modalScroll: {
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
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e3a8a',
    marginTop: 8,
    marginBottom: 12,
  },
  roleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  roleButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  roleButtonSelected: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  roleButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  roleButtonTextSelected: {
    color: '#ffffff',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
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
    fontWeight: '600',
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
});
