import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  FileText,
  ShieldAlert,
  HardHat,
  BookOpen,
  Gift,
  Megaphone,
  Search,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

interface PolicyItem {
  id: string;
  trainingType: string;
  title: string;
  content: string;
  version: string;
  effectiveDate: string;
  lastUpdated: string;
  nextReviewDate: string | null;
  isActive: boolean;
}

type FormMode = 'create' | 'edit';

const TRAINING_TYPES = [
  { id: 'posh', label: 'POSH Policy', icon: ShieldAlert, color: '#ef4444' },
  { id: 'safety', label: 'Safety Policy', icon: HardHat, color: '#f59e0b' },
  { id: 'code-of-conduct', label: 'Code of Conduct', icon: BookOpen, color: '#3b82f6' },
  { id: 'gifts-hospitality', label: 'Gifts & Hospitality', icon: Gift, color: '#8b5cf6' },
  { id: 'whistle-blower', label: 'Whistle Blower', icon: Megaphone, color: '#10b981' },
] as const;

function getTrainingTypeLabel(type: string): string {
  return TRAINING_TYPES.find((t) => t.id === type)?.label ?? type;
}

function getTrainingTypeColor(type: string): string {
  return TRAINING_TYPES.find((t) => t.id === type)?.color ?? '#6b7280';
}

function getTrainingTypeIcon(type: string) {
  return TRAINING_TYPES.find((t) => t.id === type)?.icon ?? FileText;
}

export default function AdminPoliciesScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [editingPolicy, setEditingPolicy] = useState<PolicyItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formVersion, setFormVersion] = useState('1.0');
  const [formEffectiveDate, setFormEffectiveDate] = useState('');
  const [formNextReviewDate, setFormNextReviewDate] = useState('');
  const [formTrainingType, setFormTrainingType] = useState('posh');
  const [showTypePicker, setShowTypePicker] = useState(false);

  const utils = trpc.useUtils();

  const policiesQuery = trpc.learning.admin.listPolicies.useQuery(
    { includeInactive: showInactive },
    { refetchOnWindowFocus: true }
  );

  const createMutation = trpc.learning.admin.createPolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Policy created successfully');
    },
    onError: (err) => {
      Alert.alert('Error', err.message || 'Failed to create policy');
    },
  });

  const updateMutation = trpc.learning.admin.updatePolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Policy updated successfully');
    },
    onError: (err) => {
      Alert.alert('Error', err.message || 'Failed to update policy');
    },
  });

  const deleteMutation = trpc.learning.admin.deletePolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      setDeleteConfirmId(null);
      Alert.alert('Success', 'Policy deleted successfully');
    },
    onError: (err) => {
      Alert.alert('Error', err.message || 'Failed to delete policy');
    },
  });

  const resetForm = useCallback(() => {
    setFormTitle('');
    setFormContent('');
    setFormVersion('1.0');
    setFormEffectiveDate(new Date().toISOString().split('T')[0]);
    setFormNextReviewDate('');
    setFormTrainingType('posh');
    setEditingPolicy(null);
    setShowTypePicker(false);
  }, []);

  const openCreateModal = useCallback(() => {
    resetForm();
    setFormMode('create');
    setModalVisible(true);
  }, [resetForm]);

  const openEditModal = useCallback((policy: PolicyItem) => {
    setFormMode('edit');
    setEditingPolicy(policy);
    setFormTitle(policy.title);
    setFormContent(policy.content);
    setFormVersion(policy.version);
    setFormEffectiveDate(
      policy.effectiveDate ? new Date(policy.effectiveDate).toISOString().split('T')[0] : ''
    );
    setFormNextReviewDate(
      policy.nextReviewDate ? new Date(policy.nextReviewDate).toISOString().split('T')[0] : ''
    );
    setFormTrainingType(policy.trainingType);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!formTitle.trim()) {
      Alert.alert('Validation', 'Please enter a policy title');
      return;
    }
    if (!formContent.trim()) {
      Alert.alert('Validation', 'Please enter policy content');
      return;
    }
    if (!formVersion.trim()) {
      Alert.alert('Validation', 'Please enter a version number');
      return;
    }
    if (!formEffectiveDate.trim()) {
      Alert.alert('Validation', 'Please enter an effective date');
      return;
    }

    if (formMode === 'create') {
      createMutation.mutate({
        trainingType: formTrainingType,
        title: formTitle.trim(),
        content: formContent.trim(),
        version: formVersion.trim(),
        effectiveDate: formEffectiveDate.trim(),
        nextReviewDate: formNextReviewDate.trim() || undefined,
      });
    } else if (editingPolicy) {
      updateMutation.mutate({
        trainingType: editingPolicy.trainingType,
        title: formTitle.trim(),
        content: formContent.trim(),
        version: formVersion.trim(),
        effectiveDate: formEffectiveDate.trim(),
      });
    }
  }, [
    formMode,
    formTitle,
    formContent,
    formVersion,
    formEffectiveDate,
    formNextReviewDate,
    formTrainingType,
    editingPolicy,
    createMutation,
    updateMutation,
  ]);

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate({ id, hardDelete: false });
    },
    [deleteMutation]
  );

  const policies = (policiesQuery.data?.policies ?? []) as PolicyItem[];

  const filteredPolicies = policies.filter((p) => {
    if (filterType && p.trainingType !== filterType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.trainingType.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: 'Policy Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '600' as const },
        }}
      />

      <View style={styles.container}>
        <View style={styles.toolbar}>
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Search size={18} color="#9ca3af" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search policies..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={openCreateModal}
              activeOpacity={0.8}
            >
              <Plus size={20} color="#fff" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            <TouchableOpacity
              style={[styles.filterChip, !filterType && styles.filterChipActive]}
              onPress={() => setFilterType(null)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, !filterType && styles.filterChipTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {TRAINING_TYPES.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.filterChip,
                  filterType === t.id && { backgroundColor: t.color + '18', borderColor: t.color },
                ]}
                onPress={() => setFilterType(filterType === t.id ? null : t.id)}
                activeOpacity={0.7}
              >
                <t.icon size={14} color={filterType === t.id ? t.color : '#6b7280'} />
                <Text
                  style={[
                    styles.filterChipText,
                    filterType === t.id && { color: t.color, fontWeight: '600' as const },
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={styles.toggleInactive}
            onPress={() => setShowInactive(!showInactive)}
            activeOpacity={0.7}
          >
            {showInactive ? (
              <Eye size={16} color="#6b7280" />
            ) : (
              <EyeOff size={16} color="#6b7280" />
            )}
            <Text style={styles.toggleInactiveText}>
              {showInactive ? 'Showing inactive' : 'Hiding inactive'}
            </Text>
          </TouchableOpacity>
        </View>

        {policiesQuery.isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1e3a8a" />
            <Text style={styles.loadingText}>Loading policies...</Text>
          </View>
        ) : filteredPolicies.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FileText size={48} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No policies found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery || filterType
                ? 'Try adjusting your filters'
                : 'Tap "Add" to create your first policy'}
            </Text>
          </View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredPolicies.map((policy) => {
              const isExpanded = expandedId === policy.id;
              const TypeIcon = getTrainingTypeIcon(policy.trainingType);
              const typeColor = getTrainingTypeColor(policy.trainingType);

              return (
                <View key={policy.id} style={[styles.card, !policy.isActive && styles.cardInactive]}>
                  <TouchableOpacity
                    style={styles.cardHeader}
                    onPress={() => setExpandedId(isExpanded ? null : policy.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.typeIconBg, { backgroundColor: typeColor + '15' }]}>
                      <TypeIcon size={22} color={typeColor} />
                    </View>
                    <View style={styles.cardHeaderInfo}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {policy.title}
                      </Text>
                      <View style={styles.cardMeta}>
                        <View style={[styles.typeBadge, { backgroundColor: typeColor + '18' }]}>
                          <Text style={[styles.typeBadgeText, { color: typeColor }]}>
                            {getTrainingTypeLabel(policy.trainingType)}
                          </Text>
                        </View>
                        <Text style={styles.versionText}>v{policy.version}</Text>
                        {!policy.isActive && (
                          <View style={styles.inactiveBadge}>
                            <Text style={styles.inactiveBadgeText}>Inactive</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    {isExpanded ? (
                      <ChevronUp size={20} color="#9ca3af" />
                    ) : (
                      <ChevronDown size={20} color="#9ca3af" />
                    )}
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.cardBody}>
                      <View style={styles.cardDates}>
                        <View style={styles.dateItem}>
                          <Text style={styles.dateLabel}>Effective Date</Text>
                          <Text style={styles.dateValue}>
                            {policy.effectiveDate
                              ? new Date(policy.effectiveDate).toLocaleDateString()
                              : '—'}
                          </Text>
                        </View>
                        <View style={styles.dateItem}>
                          <Text style={styles.dateLabel}>Last Updated</Text>
                          <Text style={styles.dateValue}>
                            {policy.lastUpdated
                              ? new Date(policy.lastUpdated).toLocaleDateString()
                              : '—'}
                          </Text>
                        </View>
                        <View style={styles.dateItem}>
                          <Text style={styles.dateLabel}>Next Review</Text>
                          <Text style={styles.dateValue}>
                            {policy.nextReviewDate
                              ? new Date(policy.nextReviewDate).toLocaleDateString()
                              : '—'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.contentPreview}>
                        <Text style={styles.contentPreviewLabel}>Content Preview</Text>
                        <Text style={styles.contentPreviewText} numberOfLines={6}>
                          {policy.content.replace(/[#*_]/g, '').substring(0, 400)}...
                        </Text>
                      </View>

                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.editButton}
                          onPress={() => openEditModal(policy)}
                          activeOpacity={0.7}
                        >
                          <Edit3 size={16} color="#1e3a8a" />
                          <Text style={styles.editButtonText}>Edit</Text>
                        </TouchableOpacity>
                        {deleteConfirmId === policy.id ? (
                          <View style={styles.deleteConfirmRow}>
                            <Text style={styles.deleteConfirmText}>Delete?</Text>
                            <TouchableOpacity
                              style={styles.deleteConfirmYes}
                              onPress={() => handleDelete(policy.id)}
                              activeOpacity={0.7}
                            >
                              <Check size={16} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.deleteConfirmNo}
                              onPress={() => setDeleteConfirmId(null)}
                              activeOpacity={0.7}
                            >
                              <X size={16} color="#6b7280" />
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => setDeleteConfirmId(policy.id)}
                            activeOpacity={0.7}
                          >
                            <Trash2 size={16} color="#ef4444" />
                            <Text style={styles.deleteButtonText}>Delete</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}>
              <X size={24} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {formMode === 'create' ? 'Create Policy' : 'Edit Policy'}
            </Text>
            <TouchableOpacity
              style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={isSaving}
              activeOpacity={0.8}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalBodyContent}
            keyboardShouldPersistTaps="handled"
          >
            {formMode === 'create' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Training Type *</Text>
                <TouchableOpacity
                  style={styles.typeSelector}
                  onPress={() => setShowTypePicker(!showTypePicker)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.typeSelectorText}>
                    {getTrainingTypeLabel(formTrainingType)}
                  </Text>
                  <ChevronDown size={18} color="#6b7280" />
                </TouchableOpacity>
                {showTypePicker && (
                  <View style={styles.typePickerDropdown}>
                    {TRAINING_TYPES.map((t) => (
                      <TouchableOpacity
                        key={t.id}
                        style={[
                          styles.typePickerItem,
                          formTrainingType === t.id && styles.typePickerItemActive,
                        ]}
                        onPress={() => {
                          setFormTrainingType(t.id);
                          setShowTypePicker(false);
                        }}
                        activeOpacity={0.7}
                      >
                        <t.icon
                          size={18}
                          color={formTrainingType === t.id ? t.color : '#6b7280'}
                        />
                        <Text
                          style={[
                            styles.typePickerItemText,
                            formTrainingType === t.id && { color: t.color, fontWeight: '600' as const },
                          ]}
                        >
                          {t.label}
                        </Text>
                        {formTrainingType === t.id && <Check size={16} color={t.color} />}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}

            {formMode === 'edit' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Training Type</Text>
                <View style={styles.readonlyField}>
                  <Text style={styles.readonlyFieldText}>
                    {getTrainingTypeLabel(formTrainingType)}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title *</Text>
              <TextInput
                style={styles.formInput}
                value={formTitle}
                onChangeText={setFormTitle}
                placeholder="Enter policy title"
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.formLabel}>Version *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formVersion}
                  onChangeText={setFormVersion}
                  placeholder="e.g. 1.0"
                  placeholderTextColor="#9ca3af"
                />
              </View>
              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.formLabel}>Effective Date *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formEffectiveDate}
                  onChangeText={setFormEffectiveDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            {formMode === 'create' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Next Review Date</Text>
                <TextInput
                  style={styles.formInput}
                  value={formNextReviewDate}
                  onChangeText={setFormNextReviewDate}
                  placeholder="YYYY-MM-DD (optional)"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            )}

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Policy Content (Markdown) *</Text>
              <TextInput
                style={styles.formTextArea}
                value={formContent}
                onChangeText={setFormContent}
                placeholder="Enter policy content in markdown format..."
                placeholderTextColor="#9ca3af"
                multiline
                textAlignVertical="top"
                scrollEnabled
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  container: {
    flex: 1,
  },
  toolbar: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e3a8a',
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 42,
    gap: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  filterChipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  filterChipText: {
    fontSize: 13,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600' as const,
  },
  toggleInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  toggleInactiveText: {
    fontSize: 13,
    color: '#6b7280',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#374151',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  cardInactive: {
    opacity: 0.6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  typeIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#111827',
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  versionText: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500' as const,
  },
  inactiveBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  inactiveBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  cardBody: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    padding: 14,
  },
  cardDates: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  dateItem: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 10,
  },
  dateLabel: {
    fontSize: 11,
    color: '#9ca3af',
    fontWeight: '500' as const,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600' as const,
  },
  contentPreview: {
    marginBottom: 14,
  },
  contentPreviewLabel: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '500' as const,
    marginBottom: 6,
  },
  contentPreviewText: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#dbeafe',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fee2e2',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  deleteConfirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteConfirmText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  deleteConfirmYes: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteConfirmNo: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  saveButton: {
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    minWidth: 72,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600' as const,
  },
  modalBody: {
    flex: 1,
  },
  modalBodyContent: {
    padding: 16,
    gap: 16,
  },
  formGroup: {
    gap: 6,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#374151',
  },
  formInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
  },
  formTextArea: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
    minHeight: 300,
    lineHeight: 22,
  },
  formRow: {
    flexDirection: 'row',
  },
  typeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  typeSelectorText: {
    fontSize: 15,
    color: '#111827',
  },
  typePickerDropdown: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
  },
  typePickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  typePickerItemActive: {
    backgroundColor: '#f0f9ff',
  },
  typePickerItemText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
  },
  readonlyField: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  readonlyFieldText: {
    fontSize: 15,
    color: '#6b7280',
  },
});
