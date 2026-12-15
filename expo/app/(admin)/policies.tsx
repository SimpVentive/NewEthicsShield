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
  Video,
  ClipboardList,
  Link,
  Tag,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import type { Language } from '@/constants/translations';

interface PolicyItem {
  id: string;
  trainingType: string;
  title: string;
  content: string;
  language: Language;
  version: string;
  effectiveDate: string;
  lastUpdated: string;
  nextReviewDate: string | null;
  isActive: boolean;
}

interface VideoItem {
  id: string;
  trainingType: string;
  title: string;
  description: string | null;
  videoUrl: string;
  durationMinutes: number | null;
  createdAt: string;
}

interface QuestionItem {
  id: string;
  trainingType: string;
  language: Language;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string | null;
  difficulty: string;
}

type FormMode = 'create' | 'edit';
type AdminTab = 'policies' | 'videos' | 'quizzes';

const ICON_MAP: Record<string, any> = {
  ShieldAlert,
  HardHat,
  BookOpen,
  Gift,
  Megaphone,
  FileText,
};

function getIcon(iconName: string) {
  return ICON_MAP[iconName] ?? FileText;
}

function ContentLanguageSelector({ value, onChange }: { value: Language; onChange: (language: Language) => void }) {
  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' },
  ];

  return (
    <View style={styles.filterRow}>
      {languages.map((language) => (
        <TouchableOpacity
          key={language.code}
          style={[styles.filterChip, value === language.code && styles.filterChipActive]}
          onPress={() => onChange(language.code)}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterChipText, value === language.code && styles.filterChipTextActive]}>
            {language.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function LanguageFilter({ value, onChange }: { value: Language | null; onChange: (language: Language | null) => void }) {
  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' },
  ];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
      <TouchableOpacity
        style={[styles.filterChip, value === null && styles.filterChipActive]}
        onPress={() => onChange(null)}
        activeOpacity={0.7}
      >
        <Text style={[styles.filterChipText, value === null && styles.filterChipTextActive]}>All languages</Text>
      </TouchableOpacity>
      {languages.map((language) => (
        <TouchableOpacity
          key={language.code}
          style={[styles.filterChip, value === language.code && styles.filterChipActive]}
          onPress={() => onChange(language.code)}
          activeOpacity={0.7}
        >
          <Text style={[styles.filterChipText, value === language.code && styles.filterChipTextActive]}>
            {language.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export default function AdminPoliciesScreen() {
  const [activeTab, setActiveTab] = useState<AdminTab>('policies');

  const policyTypesQuery = trpc.learning.admin.listPolicyTypes.useQuery();
  const policyTypes = policyTypesQuery.data?.types ?? [
    { id: 'posh', label: 'POSH Policy', color: '#ef4444', icon: 'ShieldAlert' },
    { id: 'safety', label: 'Safety Policy', color: '#f59e0b', icon: 'HardHat' },
    { id: 'code-of-conduct', label: 'Code of Conduct', color: '#3b82f6', icon: 'BookOpen' },
    { id: 'gifts-hospitality', label: 'Gifts & Hospitality', color: '#8b5cf6', icon: 'Gift' },
    { id: 'whistle-blower', label: 'Whistle Blower', color: '#10b981', icon: 'Megaphone' },
  ];

  function getTypeLabel(type: string): string {
    return policyTypes.find((t) => t.id === type)?.label ?? type;
  }
  function getTypeColor(type: string): string {
    return policyTypes.find((t) => t.id === type)?.color ?? '#6b7280';
  }
  function getTypeIcon(type: string) {
    const iconName = policyTypes.find((t) => t.id === type)?.icon ?? 'FileText';
    return getIcon(iconName);
  }

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: 'policies', label: 'Policies', icon: FileText },
    { id: 'videos', label: 'Videos', icon: Video },
    { id: 'quizzes', label: 'Quizzes', icon: ClipboardList },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: 'Learning Management',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '600' as const },
        }}
      />
      <View style={styles.container}>
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabItem, isActive && styles.tabItemActive]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Icon size={18} color={isActive ? '#1e3a8a' : '#9ca3af'} />
                <Text style={[styles.tabItemText, isActive && styles.tabItemTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {activeTab === 'policies' && (
          <PolicySection policyTypes={policyTypes} getTypeLabel={getTypeLabel} getTypeColor={getTypeColor} getTypeIcon={getTypeIcon} />
        )}
        {activeTab === 'videos' && (
          <VideoSection policyTypes={policyTypes} getTypeLabel={getTypeLabel} getTypeColor={getTypeColor} />
        )}
        {activeTab === 'quizzes' && (
          <QuizSection policyTypes={policyTypes} getTypeLabel={getTypeLabel} getTypeColor={getTypeColor} />
        )}
      </View>
    </SafeAreaView>
  );
}

interface SectionProps {
  policyTypes: { id: string; label: string; color: string; icon: string }[];
  getTypeLabel: (type: string) => string;
  getTypeColor: (type: string) => string;
  getTypeIcon?: (type: string) => any;
}

function PolicySection({ policyTypes, getTypeLabel, getTypeColor, getTypeIcon }: SectionProps & { getTypeIcon: (type: string) => any }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [editingPolicy, setEditingPolicy] = useState<PolicyItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterLanguage, setFilterLanguage] = useState<Language | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formLanguage, setFormLanguage] = useState<Language>('en');
  const [formVersion, setFormVersion] = useState('1.0');
  const [formEffectiveDate, setFormEffectiveDate] = useState('');
  const [formNextReviewDate, setFormNextReviewDate] = useState('');
  const [formTrainingType, setFormTrainingType] = useState('posh');
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [customTypeId, setCustomTypeId] = useState('');

  const [showCustomTypeInput, setShowCustomTypeInput] = useState(false);

  const utils = trpc.useUtils();

  const policiesQuery = trpc.learning.admin.listPolicies.useQuery(
    { includeInactive: showInactive, language: filterLanguage ?? undefined },
    { refetchOnWindowFocus: true }
  );

  const createMutation = trpc.learning.admin.createPolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      utils.learning.admin.listPolicyTypes.invalidate();
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Policy created successfully');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to create policy'),
  });

  const updateMutation = trpc.learning.admin.updatePolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Policy updated successfully');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to update policy'),
  });

  const deleteMutation = trpc.learning.admin.deletePolicy.useMutation({
    onSuccess: () => {
      utils.learning.admin.listPolicies.invalidate();
      setDeleteConfirmId(null);
      Alert.alert('Success', 'Policy deleted successfully');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to delete policy'),
  });

  const resetForm = useCallback(() => {
    setFormTitle('');
    setFormContent('');
    setFormLanguage('en');
    setFormVersion('1.0');
    setFormEffectiveDate(new Date().toISOString().split('T')[0]);
    setFormNextReviewDate('');
    setFormTrainingType('posh');
    setEditingPolicy(null);
    setShowTypePicker(false);
    setShowCustomTypeInput(false);
    setCustomTypeId('');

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
    setFormLanguage(policy.language);
    setFormVersion(policy.version);
    setFormEffectiveDate(policy.effectiveDate ? new Date(policy.effectiveDate).toISOString().split('T')[0] : '');
    setFormNextReviewDate(policy.nextReviewDate ? new Date(policy.nextReviewDate).toISOString().split('T')[0] : '');
    setFormTrainingType(policy.trainingType);
    setModalVisible(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!formTitle.trim()) { Alert.alert('Validation', 'Please enter a policy title'); return; }
    if (!formContent.trim()) { Alert.alert('Validation', 'Please enter policy content'); return; }
    if (!formVersion.trim()) { Alert.alert('Validation', 'Please enter a version number'); return; }
    if (!formEffectiveDate.trim()) { Alert.alert('Validation', 'Please enter an effective date'); return; }

    const selectedType = showCustomTypeInput && customTypeId.trim()
      ? customTypeId.trim().toLowerCase().replace(/\s+/g, '-')
      : formTrainingType;

    if (formMode === 'create') {
      createMutation.mutate({
        trainingType: selectedType,
        title: formTitle.trim(),
        content: formContent.trim(),
        language: formLanguage,
        version: formVersion.trim(),
        effectiveDate: formEffectiveDate.trim(),
        nextReviewDate: formNextReviewDate.trim() || undefined,
      });
    } else if (editingPolicy) {
      updateMutation.mutate({
        trainingType: editingPolicy.trainingType,
        language: formLanguage,
        title: formTitle.trim(),
        content: formContent.trim(),
        version: formVersion.trim(),
        effectiveDate: formEffectiveDate.trim(),
      });
    }
  }, [formMode, formTitle, formContent, formLanguage, formVersion, formEffectiveDate, formNextReviewDate, formTrainingType, editingPolicy, createMutation, updateMutation, showCustomTypeInput, customTypeId]);

  const handleDelete = useCallback((id: string) => {
    deleteMutation.mutate({ id, hardDelete: false });
  }, [deleteMutation]);

  const policies = (policiesQuery.data?.policies ?? []) as PolicyItem[];
  const filteredPolicies = policies.filter((p) => {
    if (filterType && p.trainingType !== filterType) return false;
    if (filterLanguage && p.language !== filterLanguage) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.trainingType.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
    }
    return true;
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.toolbar}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={18} color="#9ca3af" />
            <TextInput style={styles.searchInput} placeholder="Search policies..." placeholderTextColor="#9ca3af" value={searchQuery} onChangeText={setSearchQuery} />
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openCreateModal} activeOpacity={0.8}>
            <Plus size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity style={[styles.filterChip, !filterType && styles.filterChipActive]} onPress={() => setFilterType(null)} activeOpacity={0.7}>
            <Text style={[styles.filterChipText, !filterType && styles.filterChipTextActive]}>All</Text>
          </TouchableOpacity>
          {policyTypes.map((t) => {
            const TypeIcon = getIcon(t.icon);
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.filterChip, filterType === t.id && { backgroundColor: t.color + '18', borderColor: t.color }]}
                onPress={() => setFilterType(filterType === t.id ? null : t.id)}
                activeOpacity={0.7}
              >
                <TypeIcon size={14} color={filterType === t.id ? t.color : '#6b7280'} />
                <Text style={[styles.filterChipText, filterType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <LanguageFilter value={filterLanguage} onChange={setFilterLanguage} />
        <TouchableOpacity style={styles.toggleInactive} onPress={() => setShowInactive(!showInactive)} activeOpacity={0.7}>
          {showInactive ? <Eye size={16} color="#6b7280" /> : <EyeOff size={16} color="#6b7280" />}
          <Text style={styles.toggleInactiveText}>{showInactive ? 'Showing inactive' : 'Hiding inactive'}</Text>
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
          <Text style={styles.emptySubtitle}>{searchQuery || filterType || filterLanguage ? 'Try adjusting your filters' : 'Tap &quot;Add&quot; to create your first policy'}</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {filteredPolicies.map((policy) => {
            const isExpanded = expandedId === policy.id;
            const TypeIcon = getTypeIcon(policy.trainingType);
            const typeColor = getTypeColor(policy.trainingType);
            return (
              <View key={policy.id} style={[styles.card, !policy.isActive && styles.cardInactive]}>
                <TouchableOpacity style={styles.cardHeader} onPress={() => setExpandedId(isExpanded ? null : policy.id)} activeOpacity={0.7}>
                  <View style={[styles.typeIconBg, { backgroundColor: typeColor + '15' }]}>
                    <TypeIcon size={22} color={typeColor} />
                  </View>
                  <View style={styles.cardHeaderInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{policy.title}</Text>
                    <View style={styles.cardMeta}>
                      <View style={[styles.typeBadge, { backgroundColor: typeColor + '18' }]}>
                        <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(policy.trainingType)}</Text>
                      </View>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>{policy.language.toUpperCase()}</Text>
                      </View>
                      <Text style={styles.versionText}>v{policy.version}</Text>
                      {!policy.isActive && <View style={styles.inactiveBadge}><Text style={styles.inactiveBadgeText}>Inactive</Text></View>}
                    </View>
                  </View>
                  {isExpanded ? <ChevronUp size={20} color="#9ca3af" /> : <ChevronDown size={20} color="#9ca3af" />}
                </TouchableOpacity>
                {isExpanded && (
                  <View style={styles.cardBody}>
                    <View style={styles.cardDates}>
                      <View style={styles.dateItem}><Text style={styles.dateLabel}>Effective Date</Text><Text style={styles.dateValue}>{policy.effectiveDate ? new Date(policy.effectiveDate).toLocaleDateString() : '—'}</Text></View>
                      <View style={styles.dateItem}><Text style={styles.dateLabel}>Last Updated</Text><Text style={styles.dateValue}>{policy.lastUpdated ? new Date(policy.lastUpdated).toLocaleDateString() : '—'}</Text></View>
                      <View style={styles.dateItem}><Text style={styles.dateLabel}>Next Review</Text><Text style={styles.dateValue}>{policy.nextReviewDate ? new Date(policy.nextReviewDate).toLocaleDateString() : '—'}</Text></View>
                    </View>
                    <View style={styles.contentPreview}>
                      <Text style={styles.contentPreviewLabel}>Content Preview</Text>
                      <Text style={styles.contentPreviewText} numberOfLines={6}>{policy.content.replace(/[#*_]/g, '').substring(0, 400)}...</Text>
                    </View>
                    <View style={styles.cardActions}>
                      <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(policy)} activeOpacity={0.7}>
                        <Edit3 size={16} color="#1e3a8a" /><Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>
                      {deleteConfirmId === policy.id ? (
                        <View style={styles.deleteConfirmRow}>
                          <Text style={styles.deleteConfirmText}>Delete?</Text>
                          <TouchableOpacity style={styles.deleteConfirmYes} onPress={() => handleDelete(policy.id)} activeOpacity={0.7}><Check size={16} color="#fff" /></TouchableOpacity>
                          <TouchableOpacity style={styles.deleteConfirmNo} onPress={() => setDeleteConfirmId(null)} activeOpacity={0.7}><X size={16} color="#6b7280" /></TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity style={styles.deleteButton} onPress={() => setDeleteConfirmId(policy.id)} activeOpacity={0.7}>
                          <Trash2 size={16} color="#ef4444" /><Text style={styles.deleteButtonText}>Delete</Text>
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

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}><X size={24} color="#111827" /></TouchableOpacity>
            <Text style={styles.modalTitle}>{formMode === 'create' ? 'Create Policy' : 'Edit Policy'}</Text>
            <TouchableOpacity style={[styles.saveButton, isSaving && styles.saveButtonDisabled]} onPress={handleSave} disabled={isSaving} activeOpacity={0.8}>
              {isSaving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalBodyContent} keyboardShouldPersistTaps="handled">
            {formMode === 'create' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Policy Type *</Text>
                {!showCustomTypeInput ? (
                  <>
                    <TouchableOpacity style={styles.typeSelector} onPress={() => setShowTypePicker(!showTypePicker)} activeOpacity={0.7}>
                      <Text style={styles.typeSelectorText}>{getTypeLabel(formTrainingType)}</Text>
                      <ChevronDown size={18} color="#6b7280" />
                    </TouchableOpacity>
                    {showTypePicker && (
                      <View style={styles.typePickerDropdown}>
                        {policyTypes.map((t) => {
                          const TIcon = getIcon(t.icon);
                          return (
                            <TouchableOpacity
                              key={t.id}
                              style={[styles.typePickerItem, formTrainingType === t.id && styles.typePickerItemActive]}
                              onPress={() => { setFormTrainingType(t.id); setShowTypePicker(false); }}
                              activeOpacity={0.7}
                            >
                              <TIcon size={18} color={formTrainingType === t.id ? t.color : '#6b7280'} />
                              <Text style={[styles.typePickerItemText, formTrainingType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
                              {formTrainingType === t.id && <Check size={16} color={t.color} />}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                    <TouchableOpacity style={styles.addCustomTypeBtn} onPress={() => setShowCustomTypeInput(true)} activeOpacity={0.7}>
                      <Plus size={16} color="#1e3a8a" />
                      <Text style={styles.addCustomTypeBtnText}>Add New Policy Type</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <View style={styles.customTypeContainer}>
                    <TextInput
                      style={styles.formInput}
                      value={customTypeId}
                      onChangeText={setCustomTypeId}
                      placeholder="e.g. anti-bribery"
                      placeholderTextColor="#9ca3af"
                    />
                    <Text style={styles.customTypeHint}>Use lowercase with hyphens (e.g. anti-bribery, data-privacy)</Text>
                    <TouchableOpacity style={styles.addCustomTypeBtn} onPress={() => { setShowCustomTypeInput(false); setCustomTypeId(''); }} activeOpacity={0.7}>
                      <Tag size={16} color="#6b7280" />
                      <Text style={[styles.addCustomTypeBtnText, { color: '#6b7280' }]}>Use Existing Policy Type</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
            {formMode === 'edit' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Policy Type</Text>
                <View style={styles.readonlyField}><Text style={styles.readonlyFieldText}>{getTypeLabel(formTrainingType)}</Text></View>
              </View>
            )}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Content Language *</Text>
              <ContentLanguageSelector value={formLanguage} onChange={setFormLanguage} />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Title *</Text>
              <TextInput style={styles.formInput} value={formTitle} onChangeText={setFormTitle} placeholder="Enter policy title" placeholderTextColor="#9ca3af" />
            </View>
            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.formLabel}>Version *</Text>
                <TextInput style={styles.formInput} value={formVersion} onChangeText={setFormVersion} placeholder="e.g. 1.0" placeholderTextColor="#9ca3af" />
              </View>
              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.formLabel}>Effective Date *</Text>
                <TextInput style={styles.formInput} value={formEffectiveDate} onChangeText={setFormEffectiveDate} placeholder="YYYY-MM-DD" placeholderTextColor="#9ca3af" />
              </View>
            </View>
            {formMode === 'create' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Next Review Date</Text>
                <TextInput style={styles.formInput} value={formNextReviewDate} onChangeText={setFormNextReviewDate} placeholder="YYYY-MM-DD (optional)" placeholderTextColor="#9ca3af" />
              </View>
            )}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Policy Content (Markdown) *</Text>
              <TextInput style={styles.formTextArea} value={formContent} onChangeText={setFormContent} placeholder="Enter policy content in markdown format..." placeholderTextColor="#9ca3af" multiline textAlignVertical="top" scrollEnabled />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function VideoSection({ policyTypes, getTypeLabel, getTypeColor }: SectionProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formDuration, setFormDuration] = useState('');
  const [formTrainingType, setFormTrainingType] = useState('posh');
  const [showTypePicker, setShowTypePicker] = useState(false);

  const utils = trpc.useUtils();
  const videosQuery = trpc.learning.admin.listVideos.useQuery(
    filterType ? { trainingType: filterType } : undefined
  );
  const videos = (videosQuery.data?.videos ?? []) as VideoItem[];

  const createMutation = trpc.learning.admin.createVideo.useMutation({
    onSuccess: () => {
      utils.learning.admin.listVideos.invalidate();
      setModalVisible(false);
      resetVideoForm();
      Alert.alert('Success', 'Video added successfully');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to add video'),
  });

  const deleteMutation = trpc.learning.admin.deleteVideo.useMutation({
    onSuccess: () => {
      utils.learning.admin.listVideos.invalidate();
      setDeleteConfirmId(null);
      Alert.alert('Success', 'Video deleted');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to delete video'),
  });

  const resetVideoForm = useCallback(() => {
    setFormTitle('');
    setFormDescription('');
    setFormVideoUrl('');
    setFormDuration('');
    setFormTrainingType('posh');
    setShowTypePicker(false);
  }, []);

  const handleSaveVideo = useCallback(() => {
    if (!formTitle.trim()) { Alert.alert('Validation', 'Please enter a video title'); return; }
    if (!formVideoUrl.trim()) { Alert.alert('Validation', 'Please enter a video URL'); return; }
    createMutation.mutate({
      trainingType: formTrainingType,
      title: formTitle.trim(),
      description: formDescription.trim() || undefined,
      videoUrl: formVideoUrl.trim(),
      durationMinutes: formDuration ? parseInt(formDuration, 10) : undefined,
    });
  }, [formTitle, formDescription, formVideoUrl, formDuration, formTrainingType, createMutation]);

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.toolbar}>
        <View style={styles.searchRow}>
          <Text style={styles.sectionTitle}>Training Videos</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => { resetVideoForm(); setModalVisible(true); }} activeOpacity={0.8}>
            <Plus size={20} color="#fff" /><Text style={styles.addButtonText}>Add Video</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity style={[styles.filterChip, !filterType && styles.filterChipActive]} onPress={() => setFilterType(null)} activeOpacity={0.7}>
            <Text style={[styles.filterChipText, !filterType && styles.filterChipTextActive]}>All</Text>
          </TouchableOpacity>
          {policyTypes.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[styles.filterChip, filterType === t.id && { backgroundColor: t.color + '18', borderColor: t.color }]}
              onPress={() => setFilterType(filterType === t.id ? null : t.id)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, filterType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {videosQuery.isLoading ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#1e3a8a" /><Text style={styles.loadingText}>Loading videos...</Text></View>
      ) : videos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Video size={48} color="#d1d5db" />
          <Text style={styles.emptyTitle}>No videos found</Text>
          <Text style={styles.emptySubtitle}>Tap &quot;Add Video&quot; to upload a training video</Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {videos.map((video) => {
            const typeColor = getTypeColor(video.trainingType);
            return (
              <View key={video.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.typeIconBg, { backgroundColor: typeColor + '15' }]}>
                    <Video size={22} color={typeColor} />
                  </View>
                  <View style={styles.cardHeaderInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{video.title}</Text>
                    <View style={styles.cardMeta}>
                      <View style={[styles.typeBadge, { backgroundColor: typeColor + '18' }]}>
                        <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(video.trainingType)}</Text>
                      </View>
                      {video.durationMinutes && <Text style={styles.versionText}>{video.durationMinutes} min</Text>}
                    </View>
                    {video.description && <Text style={styles.videoDescription} numberOfLines={2}>{video.description}</Text>}
                    <View style={styles.videoUrlRow}>
                      <Link size={12} color="#6b7280" />
                      <Text style={styles.videoUrlText} numberOfLines={1}>{video.videoUrl}</Text>
                    </View>
                  </View>
                  {deleteConfirmId === video.id ? (
                    <View style={styles.deleteConfirmCol}>
                      <TouchableOpacity style={styles.deleteConfirmYes} onPress={() => deleteMutation.mutate({ id: video.id })} activeOpacity={0.7}><Check size={14} color="#fff" /></TouchableOpacity>
                      <TouchableOpacity style={styles.deleteConfirmNo} onPress={() => setDeleteConfirmId(null)} activeOpacity={0.7}><X size={14} color="#6b7280" /></TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => setDeleteConfirmId(video.id)} activeOpacity={0.7}>
                      <Trash2 size={18} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}><X size={24} color="#111827" /></TouchableOpacity>
            <Text style={styles.modalTitle}>Add Video</Text>
            <TouchableOpacity style={[styles.saveButton, createMutation.isPending && styles.saveButtonDisabled]} onPress={handleSaveVideo} disabled={createMutation.isPending} activeOpacity={0.8}>
              {createMutation.isPending ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalBodyContent} keyboardShouldPersistTaps="handled">
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Policy Type *</Text>
              <TouchableOpacity style={styles.typeSelector} onPress={() => setShowTypePicker(!showTypePicker)} activeOpacity={0.7}>
                <Text style={styles.typeSelectorText}>{getTypeLabel(formTrainingType)}</Text>
                <ChevronDown size={18} color="#6b7280" />
              </TouchableOpacity>
              {showTypePicker && (
                <View style={styles.typePickerDropdown}>
                  {policyTypes.map((t) => (
                    <TouchableOpacity key={t.id} style={[styles.typePickerItem, formTrainingType === t.id && styles.typePickerItemActive]} onPress={() => { setFormTrainingType(t.id); setShowTypePicker(false); }} activeOpacity={0.7}>
                      <Text style={[styles.typePickerItemText, formTrainingType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
                      {formTrainingType === t.id && <Check size={16} color={t.color} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Video Title *</Text>
              <TextInput style={styles.formInput} value={formTitle} onChangeText={setFormTitle} placeholder="Enter video title" placeholderTextColor="#9ca3af" />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Video URL *</Text>
              <TextInput style={styles.formInput} value={formVideoUrl} onChangeText={setFormVideoUrl} placeholder="https://youtube.com/watch?v=..." placeholderTextColor="#9ca3af" autoCapitalize="none" keyboardType="url" />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput style={[styles.formInput, { minHeight: 80 }]} value={formDescription} onChangeText={setFormDescription} placeholder="Brief description (optional)" placeholderTextColor="#9ca3af" multiline textAlignVertical="top" />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Duration (minutes)</Text>
              <TextInput style={styles.formInput} value={formDuration} onChangeText={setFormDuration} placeholder="e.g. 15" placeholderTextColor="#9ca3af" keyboardType="numeric" />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function QuizSection({ policyTypes, getTypeLabel, getTypeColor }: SectionProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [filterLanguage, setFilterLanguage] = useState<Language | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [formQuestion, setFormQuestion] = useState('');
  const [formLanguage, setFormLanguage] = useState<Language>('en');
  const [formOptions, setFormOptions] = useState<string[]>(['', '', '', '']);
  const [formCorrectAnswer, setFormCorrectAnswer] = useState<number>(0);
  const [formExplanation, setFormExplanation] = useState('');
  const [formDifficulty, setFormDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [formTrainingType, setFormTrainingType] = useState('posh');
  const [showTypePicker, setShowTypePicker] = useState(false);

  const utils = trpc.useUtils();
  const questionsQuery = trpc.learning.admin.getQuestionBank.useQuery({
    trainingType: filterType ?? undefined,
    language: filterLanguage ?? undefined,
  });
  const questions = (questionsQuery.data?.questions ?? []) as QuestionItem[];

  const addMutation = trpc.learning.admin.addQuestion.useMutation({
    onSuccess: () => {
      utils.learning.admin.getQuestionBank.invalidate();
      setModalVisible(false);
      resetQuizForm();
      Alert.alert('Success', 'Question added successfully');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to add question'),
  });

  const deleteMutation = trpc.learning.admin.deleteQuestion.useMutation({
    onSuccess: () => {
      utils.learning.admin.getQuestionBank.invalidate();
      setDeleteConfirmId(null);
      Alert.alert('Success', 'Question deleted');
    },
    onError: (err) => Alert.alert('Error', err.message || 'Failed to delete question'),
  });

  const resetQuizForm = useCallback(() => {
    setFormQuestion('');
    setFormLanguage('en');
    setFormOptions(['', '', '', '']);
    setFormCorrectAnswer(0);
    setFormExplanation('');
    setFormDifficulty('medium');
    setFormTrainingType('posh');
    setShowTypePicker(false);
  }, []);

  const updateOption = useCallback((index: number, value: string) => {
    setFormOptions((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const addOption = useCallback(() => {
    setFormOptions((prev) => [...prev, '']);
  }, []);

  const removeOption = useCallback((index: number) => {
    if (formOptions.length <= 2) return;
    setFormOptions((prev) => prev.filter((_, i) => i !== index));
    if (formCorrectAnswer >= formOptions.length - 1) {
      setFormCorrectAnswer(0);
    }
  }, [formOptions.length, formCorrectAnswer]);

  const handleSaveQuestion = useCallback(() => {
    if (!formQuestion.trim()) { Alert.alert('Validation', 'Please enter a question'); return; }
    const validOptions = formOptions.filter((o) => o.trim());
    if (validOptions.length < 2) { Alert.alert('Validation', 'Please enter at least 2 options'); return; }
    if (formCorrectAnswer >= validOptions.length) { Alert.alert('Validation', 'Please select a valid correct answer'); return; }
    addMutation.mutate({
      trainingType: formTrainingType,
      language: formLanguage,
      question: formQuestion.trim(),
      options: validOptions,
      correctAnswer: formCorrectAnswer,
      explanation: formExplanation.trim() || undefined,
      difficulty: formDifficulty,
    });
  }, [formQuestion, formLanguage, formOptions, formCorrectAnswer, formExplanation, formDifficulty, formTrainingType, addMutation]);

  const difficultyColors: Record<string, string> = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' };

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.toolbar}>
        <View style={styles.searchRow}>
          <Text style={styles.sectionTitle}>Quiz Questions</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => { resetQuizForm(); setModalVisible(true); }} activeOpacity={0.8}>
            <Plus size={20} color="#fff" /><Text style={styles.addButtonText}>Add Question</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity style={[styles.filterChip, !filterType && styles.filterChipActive]} onPress={() => setFilterType(null)} activeOpacity={0.7}>
            <Text style={[styles.filterChipText, !filterType && styles.filterChipTextActive]}>All</Text>
          </TouchableOpacity>
          {policyTypes.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[styles.filterChip, filterType === t.id && { backgroundColor: t.color + '18', borderColor: t.color }]}
              onPress={() => setFilterType(filterType === t.id ? null : t.id)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterChipText, filterType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <LanguageFilter value={filterLanguage} onChange={setFilterLanguage} />
      </View>

      {questionsQuery.isLoading ? (
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#1e3a8a" /><Text style={styles.loadingText}>Loading questions...</Text></View>
      ) : questions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ClipboardList size={48} color="#d1d5db" />
          <Text style={styles.emptyTitle}>No questions found</Text>
          <Text style={styles.emptySubtitle}>
            {filterType || filterLanguage
              ? 'Try adjusting your filters'
              : 'Tap "Add Question" to create quiz questions'}
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {questions.map((q, idx) => {
            const typeColor = getTypeColor(q.trainingType);
            const isExpanded = expandedId === q.id;
            return (
              <View key={q.id} style={styles.card}>
                <TouchableOpacity style={styles.cardHeader} onPress={() => setExpandedId(isExpanded ? null : q.id)} activeOpacity={0.7}>
                  <View style={[styles.questionNumber, { backgroundColor: typeColor + '15' }]}>
                    <Text style={[styles.questionNumberText, { color: typeColor }]}>{idx + 1}</Text>
                  </View>
                  <View style={styles.cardHeaderInfo}>
                    <Text style={styles.cardTitle} numberOfLines={2}>{q.question}</Text>
                    <View style={styles.cardMeta}>
                      <View style={[styles.typeBadge, { backgroundColor: typeColor + '18' }]}>
                        <Text style={[styles.typeBadgeText, { color: typeColor }]}>{getTypeLabel(q.trainingType)}</Text>
                      </View>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeBadgeText}>{q.language.toUpperCase()}</Text>
                      </View>
                      <View style={[styles.typeBadge, { backgroundColor: (difficultyColors[q.difficulty] || '#6b7280') + '18' }]}>
                        <Text style={[styles.typeBadgeText, { color: difficultyColors[q.difficulty] || '#6b7280' }]}>{q.difficulty}</Text>
                      </View>
                    </View>
                  </View>
                  {isExpanded ? <ChevronUp size={20} color="#9ca3af" /> : <ChevronDown size={20} color="#9ca3af" />}
                </TouchableOpacity>
                {isExpanded && (
                  <View style={styles.cardBody}>
                    {q.options.map((opt, optIdx) => (
                      <View key={optIdx} style={[styles.optionRow, optIdx === q.correctAnswer && styles.correctOptionRow]}>
                        <View style={[styles.optionIndex, optIdx === q.correctAnswer && { backgroundColor: '#10b981' }]}>
                          <Text style={[styles.optionIndexText, optIdx === q.correctAnswer && { color: '#fff' }]}>{String.fromCharCode(65 + optIdx)}</Text>
                        </View>
                        <Text style={[styles.optionTextDisplay, optIdx === q.correctAnswer && { fontWeight: '600' as const, color: '#10b981' }]}>{opt}</Text>
                        {optIdx === q.correctAnswer && <Check size={16} color="#10b981" />}
                      </View>
                    ))}
                    {q.explanation && (
                      <View style={styles.explanationBox}>
                        <Text style={styles.explanationLabel}>Explanation:</Text>
                        <Text style={styles.explanationContent}>{q.explanation}</Text>
                      </View>
                    )}
                    <View style={styles.cardActions}>
                      {deleteConfirmId === q.id ? (
                        <View style={styles.deleteConfirmRow}>
                          <Text style={styles.deleteConfirmText}>Delete?</Text>
                          <TouchableOpacity style={styles.deleteConfirmYes} onPress={() => deleteMutation.mutate({ questionId: q.id })} activeOpacity={0.7}><Check size={16} color="#fff" /></TouchableOpacity>
                          <TouchableOpacity style={styles.deleteConfirmNo} onPress={() => setDeleteConfirmId(null)} activeOpacity={0.7}><X size={16} color="#6b7280" /></TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity style={styles.deleteButton} onPress={() => setDeleteConfirmId(q.id)} activeOpacity={0.7}>
                          <Trash2 size={16} color="#ef4444" /><Text style={styles.deleteButtonText}>Delete</Text>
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

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} activeOpacity={0.7}><X size={24} color="#111827" /></TouchableOpacity>
            <Text style={styles.modalTitle}>Add Question</Text>
            <TouchableOpacity style={[styles.saveButton, addMutation.isPending && styles.saveButtonDisabled]} onPress={handleSaveQuestion} disabled={addMutation.isPending} activeOpacity={0.8}>
              {addMutation.isPending ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalBodyContent} keyboardShouldPersistTaps="handled">
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Policy Type *</Text>
              <TouchableOpacity style={styles.typeSelector} onPress={() => setShowTypePicker(!showTypePicker)} activeOpacity={0.7}>
                <Text style={styles.typeSelectorText}>{getTypeLabel(formTrainingType)}</Text>
                <ChevronDown size={18} color="#6b7280" />
              </TouchableOpacity>
              {showTypePicker && (
                <View style={styles.typePickerDropdown}>
                  {policyTypes.map((t) => (
                    <TouchableOpacity key={t.id} style={[styles.typePickerItem, formTrainingType === t.id && styles.typePickerItemActive]} onPress={() => { setFormTrainingType(t.id); setShowTypePicker(false); }} activeOpacity={0.7}>
                      <Text style={[styles.typePickerItemText, formTrainingType === t.id && { color: t.color, fontWeight: '600' as const }]}>{t.label}</Text>
                      {formTrainingType === t.id && <Check size={16} color={t.color} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Content Language *</Text>
              <ContentLanguageSelector value={formLanguage} onChange={setFormLanguage} />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Question *</Text>
              <TextInput style={[styles.formInput, { minHeight: 80 }]} value={formQuestion} onChangeText={setFormQuestion} placeholder="Enter the quiz question" placeholderTextColor="#9ca3af" multiline textAlignVertical="top" />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Options *</Text>
              {formOptions.map((opt, idx) => (
                <View key={idx} style={styles.optionInputRow}>
                  <TouchableOpacity
                    style={[styles.correctAnswerBtn, formCorrectAnswer === idx && styles.correctAnswerBtnActive]}
                    onPress={() => setFormCorrectAnswer(idx)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.correctAnswerBtnText, formCorrectAnswer === idx && styles.correctAnswerBtnTextActive]}>
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.formInput, { flex: 1 }]}
                    value={opt}
                    onChangeText={(val) => updateOption(idx, val)}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    placeholderTextColor="#9ca3af"
                  />
                  {formOptions.length > 2 && (
                    <TouchableOpacity onPress={() => removeOption(idx)} activeOpacity={0.7} style={styles.removeOptionBtn}>
                      <X size={16} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <TouchableOpacity style={styles.addOptionBtn} onPress={addOption} activeOpacity={0.7}>
                <Plus size={16} color="#1e3a8a" /><Text style={styles.addOptionBtnText}>Add Option</Text>
              </TouchableOpacity>
              <Text style={styles.correctHint}>Tap the letter to mark as correct answer (highlighted in green)</Text>
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Difficulty</Text>
              <View style={styles.difficultyRow}>
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <TouchableOpacity
                    key={d}
                    style={[styles.difficultyBtn, formDifficulty === d && { backgroundColor: difficultyColors[d] + '20', borderColor: difficultyColors[d] }]}
                    onPress={() => setFormDifficulty(d)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.difficultyBtnText, formDifficulty === d && { color: difficultyColors[d], fontWeight: '600' as const }]}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Explanation</Text>
              <TextInput style={[styles.formInput, { minHeight: 80 }]} value={formExplanation} onChangeText={setFormExplanation} placeholder="Why is this the correct answer? (optional)" placeholderTextColor="#9ca3af" multiline textAlignVertical="top" />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f3f4f6' },
  container: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: { borderBottomColor: '#1e3a8a' },
  tabItemText: { fontSize: 14, color: '#9ca3af', fontWeight: '500' as const },
  tabItemTextActive: { color: '#1e3a8a', fontWeight: '600' as const },
  sectionContainer: { flex: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '600' as const, color: '#111827', flex: 1 },
  toolbar: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f3f4f6', borderRadius: 10, paddingHorizontal: 12, height: 42, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#111827' },
  addButton: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1e3a8a', borderRadius: 10, paddingHorizontal: 16, height: 42, gap: 6,
  },
  addButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },
  filterRow: { flexDirection: 'row', gap: 8, paddingBottom: 8 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff',
  },
  filterChipActive: { backgroundColor: '#1e3a8a', borderColor: '#1e3a8a' },
  filterChipText: { fontSize: 13, color: '#6b7280' },
  filterChipTextActive: { color: '#fff', fontWeight: '600' as const },
  toggleInactive: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  toggleInactiveText: { fontSize: 13, color: '#6b7280' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 15, color: '#6b7280' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '600' as const, color: '#374151', marginTop: 8 },
  emptySubtitle: { fontSize: 14, color: '#9ca3af', textAlign: 'center' },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3,
  },
  cardInactive: { opacity: 0.6 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  typeIconBg: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardHeaderInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '600' as const, color: '#111827', marginBottom: 4 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  typeBadgeText: { fontSize: 11, fontWeight: '600' as const },
  versionText: { fontSize: 12, color: '#9ca3af', fontWeight: '500' as const },
  inactiveBadge: { backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  inactiveBadgeText: { fontSize: 11, fontWeight: '600' as const, color: '#ef4444' },
  cardBody: { borderTopWidth: 1, borderTopColor: '#f3f4f6', padding: 14 },
  cardDates: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  dateItem: { flex: 1, backgroundColor: '#f9fafb', borderRadius: 8, padding: 10 },
  dateLabel: { fontSize: 11, color: '#9ca3af', fontWeight: '500' as const, marginBottom: 2 },
  dateValue: { fontSize: 13, color: '#374151', fontWeight: '600' as const },
  contentPreview: { marginBottom: 14 },
  contentPreviewLabel: { fontSize: 12, color: '#9ca3af', fontWeight: '500' as const, marginBottom: 6 },
  contentPreviewText: { fontSize: 13, color: '#6b7280', lineHeight: 20 },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  editButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#dbeafe', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
  },
  editButtonText: { fontSize: 14, fontWeight: '600' as const, color: '#1e3a8a' },
  deleteButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fee2e2', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
  },
  deleteButtonText: { fontSize: 14, fontWeight: '600' as const, color: '#ef4444' },
  deleteConfirmRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deleteConfirmCol: { flexDirection: 'column', alignItems: 'center', gap: 6 },
  deleteConfirmText: { fontSize: 13, fontWeight: '600' as const, color: '#ef4444' },
  deleteConfirmYes: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center' },
  deleteConfirmNo: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center' },
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#e5e7eb',
  },
  modalTitle: { fontSize: 18, fontWeight: '700' as const, color: '#111827' },
  saveButton: {
    backgroundColor: '#1e3a8a', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 8, minWidth: 72, alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' as const },
  modalBody: { flex: 1 },
  modalBodyContent: { padding: 16, gap: 16 },
  formGroup: { gap: 6 },
  formLabel: { fontSize: 14, fontWeight: '600' as const, color: '#374151' },
  formInput: {
    backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: '#111827',
  },
  formTextArea: {
    backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#111827', minHeight: 300, lineHeight: 22,
  },
  formRow: { flexDirection: 'row' },
  typeSelector: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
  },
  typeSelectorText: { fontSize: 15, color: '#111827' },
  typePickerDropdown: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, marginTop: 4, overflow: 'hidden',
  },
  typePickerItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6',
  },
  typePickerItemActive: { backgroundColor: '#f0f9ff' },
  typePickerItemText: { flex: 1, fontSize: 15, color: '#374151' },
  readonlyField: { backgroundColor: '#f3f4f6', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12 },
  readonlyFieldText: { fontSize: 15, color: '#6b7280' },
  addCustomTypeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8,
  },
  addCustomTypeBtnText: { fontSize: 14, color: '#1e3a8a', fontWeight: '500' as const },
  customTypeContainer: { gap: 6 },
  customTypeHint: { fontSize: 12, color: '#9ca3af' },
  videoDescription: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  videoUrlRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  videoUrlText: { fontSize: 12, color: '#9ca3af', flex: 1 },
  questionNumber: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  questionNumberText: { fontSize: 15, fontWeight: '700' as const },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 10,
    borderRadius: 8, marginBottom: 4,
  },
  correctOptionRow: { backgroundColor: '#f0fdf4' },
  optionIndex: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center',
  },
  optionIndexText: { fontSize: 13, fontWeight: '600' as const, color: '#6b7280' },
  optionTextDisplay: { flex: 1, fontSize: 14, color: '#374151' },
  explanationBox: {
    backgroundColor: '#eff6ff', borderRadius: 8, padding: 12, marginTop: 8, marginBottom: 8,
  },
  explanationLabel: { fontSize: 12, fontWeight: '600' as const, color: '#1e3a8a', marginBottom: 4 },
  explanationContent: { fontSize: 13, color: '#374151', lineHeight: 20 },
  optionInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  correctAnswerBtn: {
    width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#e5e7eb',
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb',
  },
  correctAnswerBtnActive: { borderColor: '#10b981', backgroundColor: '#10b981' },
  correctAnswerBtnText: { fontSize: 14, fontWeight: '600' as const, color: '#6b7280' },
  correctAnswerBtnTextActive: { color: '#fff' },
  removeOptionBtn: { padding: 8 },
  addOptionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  addOptionBtnText: { fontSize: 14, color: '#1e3a8a', fontWeight: '500' as const },
  correctHint: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
  difficultyRow: { flexDirection: 'row', gap: 10 },
  difficultyBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center',
  },
  difficultyBtnText: { fontSize: 14, color: '#6b7280' },
});
