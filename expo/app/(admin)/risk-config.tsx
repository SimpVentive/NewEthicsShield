import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Switch,
  Dimensions,
} from 'react-native';
import { Stack } from 'expo-router';
import {
  Settings,
  Shield,
  Sliders,
  Users,
  ShieldCheck,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Save,
  X,
  AlertTriangle,
  Gauge,
  Weight,
  Layers,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ConfigTab = 'rules' | 'thresholds' | 'measures' | 'seniority';

interface RuleItem {
  id: string;
  ruleKey: string;
  label: string;
  description: string | null;
  conditionType: string;
  conditionValue: string | null;
  weight: number;
  enabled: boolean;
  sortOrder: number;
}

interface ThresholdItem {
  id: string;
  level: string;
  minScore: number;
  maxScore: number;
  color: string;
  sortOrder: number;
}

interface MeasureConfigItem {
  id: string;
  riskLevel: string;
  measureType: string;
  measureLabel: string;
  measureDescription: string | null;
  enabled: boolean;
  sortOrder: number;
}

interface SeniorityItem {
  id: string;
  designationKey: string;
  label: string;
  numericLevel: number;
  sortOrder: number;
}

const TAB_CONFIG: Array<{ key: ConfigTab; label: string; icon: React.ReactNode }> = [
  { key: 'rules', label: 'Rules', icon: <Sliders size={15} color="#94a3b8" /> },
  { key: 'thresholds', label: 'Thresholds', icon: <Gauge size={15} color="#94a3b8" /> },
  { key: 'measures', label: 'Measures', icon: <ShieldCheck size={15} color="#94a3b8" /> },
  { key: 'seniority', label: 'Seniority', icon: <Layers size={15} color="#94a3b8" /> },
];

const RISK_LEVEL_COLORS: Record<string, string> = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#dc2626',
};

const CONDITION_TYPE_LABELS: Record<string, string> = {
  category: 'Category Match',
  seniority_gap: 'Seniority Gap',
  same_location: 'Same Location',
  same_department: 'Same Department',
  direct_manager: 'Direct Manager',
  severity: 'Severity Match',
  custom: 'Custom',
};

export default function RiskConfigScreen() {
  const [activeTab, setActiveTab] = useState<ConfigTab>('rules');
  const [expandedRule, setExpandedRule] = useState<string | null>(null);
  const [expandedMeasure, setExpandedMeasure] = useState<string | null>(null);
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [showAddMeasureModal, setShowAddMeasureModal] = useState(false);
  const [showAddSeniorityModal, setShowAddSeniorityModal] = useState(false);

  const [newRuleKey, setNewRuleKey] = useState('');
  const [newRuleLabel, setNewRuleLabel] = useState('');
  const [newRuleDesc, setNewRuleDesc] = useState('');
  const [newRuleCondType, setNewRuleCondType] = useState<string>('category');
  const [newRuleCondValue, setNewRuleCondValue] = useState('');
  const [newRuleWeight, setNewRuleWeight] = useState('10');

  const [newMeasureLevel, setNewMeasureLevel] = useState('medium');
  const [newMeasureType, setNewMeasureType] = useState('');
  const [newMeasureLabel, setNewMeasureLabel] = useState('');
  const [newMeasureDesc, setNewMeasureDesc] = useState('');

  const [newSeniorityKey, setNewSeniorityKey] = useState('');
  const [newSeniorityLabel, setNewSeniorityLabel] = useState('');
  const [newSeniorityLevel, setNewSeniorityLevel] = useState('5');

  const configQuery = trpc.posh.riskConfig.getConfig.useQuery();

  const updateRuleMutation = trpc.posh.riskConfig.updateRule.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const addRuleMutation = trpc.posh.riskConfig.addRule.useMutation({
    onSuccess: () => {
      configQuery.refetch();
      setShowAddRuleModal(false);
      resetRuleForm();
      Alert.alert('Success', 'Rule added');
    },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const deleteRuleMutation = trpc.posh.riskConfig.deleteRule.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const updateThresholdMutation = trpc.posh.riskConfig.updateThreshold.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const updateMeasureMutation = trpc.posh.riskConfig.updateMeasure.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const addMeasureMutation = trpc.posh.riskConfig.addMeasure.useMutation({
    onSuccess: () => {
      configQuery.refetch();
      setShowAddMeasureModal(false);
      resetMeasureForm();
      Alert.alert('Success', 'Measure added');
    },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const deleteMeasureMutation = trpc.posh.riskConfig.deleteMeasure.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const updateSeniorityMutation = trpc.posh.riskConfig.updateSeniority.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const addSeniorityMutation = trpc.posh.riskConfig.addSeniority.useMutation({
    onSuccess: () => {
      configQuery.refetch();
      setShowAddSeniorityModal(false);
      resetSeniorityForm();
      Alert.alert('Success', 'Seniority level added');
    },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const deleteSeniorityMutation = trpc.posh.riskConfig.deleteSeniority.useMutation({
    onSuccess: () => { configQuery.refetch(); },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const resetDefaultsMutation = trpc.posh.riskConfig.resetDefaults.useMutation({
    onSuccess: (data) => {
      configQuery.refetch();
      Alert.alert('Reset Complete', data.message);
    },
    onError: (err) => { Alert.alert('Error', err.message); },
  });

  const resetRuleForm = useCallback(() => {
    setNewRuleKey('');
    setNewRuleLabel('');
    setNewRuleDesc('');
    setNewRuleCondType('category');
    setNewRuleCondValue('');
    setNewRuleWeight('10');
  }, []);

  const resetMeasureForm = useCallback(() => {
    setNewMeasureLevel('medium');
    setNewMeasureType('');
    setNewMeasureLabel('');
    setNewMeasureDesc('');
  }, []);

  const resetSeniorityForm = useCallback(() => {
    setNewSeniorityKey('');
    setNewSeniorityLabel('');
    setNewSeniorityLevel('5');
  }, []);

  const handleAddRule = useCallback(() => {
    if (!newRuleKey.trim() || !newRuleLabel.trim()) {
      Alert.alert('Validation', 'Rule key and label are required');
      return;
    }
    addRuleMutation.mutate({
      ruleKey: newRuleKey.trim(),
      label: newRuleLabel.trim(),
      description: newRuleDesc.trim() || undefined,
      conditionType: newRuleCondType as any,
      conditionValue: newRuleCondValue.trim() || undefined,
      weight: parseInt(newRuleWeight, 10) || 10,
    });
  }, [newRuleKey, newRuleLabel, newRuleDesc, newRuleCondType, newRuleCondValue, newRuleWeight]);

  const handleAddMeasure = useCallback(() => {
    if (!newMeasureType.trim() || !newMeasureLabel.trim()) {
      Alert.alert('Validation', 'Measure type and label are required');
      return;
    }
    addMeasureMutation.mutate({
      riskLevel: newMeasureLevel,
      measureType: newMeasureType.trim(),
      measureLabel: newMeasureLabel.trim(),
      measureDescription: newMeasureDesc.trim() || undefined,
    });
  }, [newMeasureLevel, newMeasureType, newMeasureLabel, newMeasureDesc]);

  const handleAddSeniority = useCallback(() => {
    if (!newSeniorityKey.trim() || !newSeniorityLabel.trim()) {
      Alert.alert('Validation', 'Designation key and label are required');
      return;
    }
    addSeniorityMutation.mutate({
      designationKey: newSeniorityKey.trim().toLowerCase().replace(/\s+/g, '_'),
      label: newSeniorityLabel.trim(),
      numericLevel: parseInt(newSeniorityLevel, 10) || 5,
    });
  }, [newSeniorityKey, newSeniorityLabel, newSeniorityLevel]);

  const handleDeleteRule = useCallback((id: string, label: string) => {
    Alert.alert('Delete Rule', `Are you sure you want to delete "${label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteRuleMutation.mutate({ id }) },
    ]);
  }, []);

  const handleDeleteMeasure = useCallback((id: string, label: string) => {
    Alert.alert('Delete Measure', `Are you sure you want to delete "${label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMeasureMutation.mutate({ id }) },
    ]);
  }, []);

  const handleDeleteSeniority = useCallback((id: string, label: string) => {
    Alert.alert('Delete Seniority', `Are you sure you want to delete "${label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSeniorityMutation.mutate({ id }) },
    ]);
  }, []);

  const handleResetDefaults = useCallback(() => {
    Alert.alert(
      'Reset to Defaults',
      'This will reset ALL risk scoring rules, thresholds, protection measures, and seniority levels to their factory defaults. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset Everything', style: 'destructive', onPress: () => resetDefaultsMutation.mutate() },
      ]
    );
  }, []);

  const data = configQuery.data;
  const rules = data?.rules || [];
  const thresholds = data?.thresholds || [];
  const measures = data?.measures || [];
  const seniorityLevels = data?.seniorityLevels || [];

  const groupedMeasures = useMemo(() => {
    const groups: Record<string, MeasureConfigItem[]> = {};
    for (const m of measures) {
      if (!groups[m.riskLevel]) groups[m.riskLevel] = [];
      groups[m.riskLevel].push(m);
    }
    return groups;
  }, [measures]);

  const totalWeight = useMemo(() => {
    return rules.filter((r) => r.enabled).reduce((sum, r) => sum + r.weight, 0);
  }, [rules]);

  const renderRulesTab = () => (
    <View>
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionTitle}>Scoring Rules</Text>
          <Text style={styles.sectionSubtitle}>
            Total possible weight: {totalWeight} pts (enabled rules)
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowAddRuleModal(true)}
          testID="add-rule-btn"
        >
          <Plus size={14} color="#fff" />
          <Text style={styles.addBtnText}>Add Rule</Text>
        </TouchableOpacity>
      </View>

      {rules.map((rule) => {
        const isExpanded = expandedRule === rule.id;
        return (
          <View key={rule.id} style={[styles.configCard, !rule.enabled && styles.configCardDisabled]}>
            <TouchableOpacity
              style={styles.configCardHeader}
              onPress={() => setExpandedRule(isExpanded ? null : rule.id)}
              activeOpacity={0.7}
            >
              <View style={styles.configCardHeaderLeft}>
                <View style={[styles.weightBadge, { backgroundColor: rule.enabled ? '#1e3a8a' : '#9ca3af' }]}>
                  <Text style={styles.weightBadgeText}>{rule.weight}</Text>
                </View>
                <View style={styles.configCardTitleWrap}>
                  <Text style={[styles.configCardTitle, !rule.enabled && styles.configCardTitleDisabled]}>
                    {rule.label}
                  </Text>
                  <Text style={styles.configCardCondType}>
                    {CONDITION_TYPE_LABELS[rule.conditionType] || rule.conditionType}
                  </Text>
                </View>
              </View>
              <View style={styles.configCardHeaderRight}>
                <Switch
                  value={rule.enabled}
                  onValueChange={(val) => updateRuleMutation.mutate({ id: rule.id, enabled: val })}
                  trackColor={{ false: '#e5e5e5', true: '#bfdbfe' }}
                  thumbColor={rule.enabled ? '#1e3a8a' : '#a3a3a3'}
                />
                {isExpanded ? <ChevronUp size={16} color="#9ca3af" /> : <ChevronDown size={16} color="#9ca3af" />}
              </View>
            </TouchableOpacity>

            {isExpanded && (
              <View style={styles.expandedContent}>
                {rule.description && (
                  <Text style={styles.ruleDescription}>{rule.description}</Text>
                )}

                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Weight (points)</Text>
                  <View style={styles.weightControl}>
                    <TouchableOpacity
                      style={styles.weightBtn}
                      onPress={() => updateRuleMutation.mutate({ id: rule.id, weight: Math.max(0, rule.weight - 5) })}
                    >
                      <Text style={styles.weightBtnText}>-5</Text>
                    </TouchableOpacity>
                    <Text style={styles.weightValue}>{rule.weight}</Text>
                    <TouchableOpacity
                      style={styles.weightBtn}
                      onPress={() => updateRuleMutation.mutate({ id: rule.id, weight: Math.min(100, rule.weight + 5) })}
                    >
                      <Text style={styles.weightBtnText}>+5</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {rule.conditionValue && (
                  <View style={styles.fieldRow}>
                    <Text style={styles.fieldLabel}>Condition Value</Text>
                    <Text style={styles.fieldValue}>{rule.conditionValue}</Text>
                  </View>
                )}

                <View style={styles.fieldRow}>
                  <Text style={styles.fieldLabel}>Rule Key</Text>
                  <Text style={styles.fieldValueMono}>{rule.ruleKey}</Text>
                </View>

                <TouchableOpacity
                  style={styles.deleteRowBtn}
                  onPress={() => handleDeleteRule(rule.id, rule.label)}
                >
                  <Trash2 size={14} color="#ef4444" />
                  <Text style={styles.deleteRowBtnText}>Delete Rule</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );

  const renderThresholdsTab = () => (
    <View>
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionTitle}>Risk Thresholds</Text>
          <Text style={styles.sectionSubtitle}>
            Define score ranges for each risk level
          </Text>
        </View>
      </View>

      <View style={styles.thresholdVisual}>
        {thresholds.map((t) => {
          const width = Math.max(((t.maxScore - t.minScore + 1) / 101) * 100, 10);
          return (
            <View
              key={t.id}
              style={[
                styles.thresholdSegment,
                { width: `${width}%` as any, backgroundColor: RISK_LEVEL_COLORS[t.level] || t.color || '#6b7280' },
              ]}
            >
              <Text style={styles.thresholdSegmentText}>{t.level.toUpperCase()}</Text>
              <Text style={styles.thresholdSegmentRange}>{t.minScore}-{t.maxScore}</Text>
            </View>
          );
        })}
      </View>

      {thresholds.map((threshold) => (
        <View key={threshold.id} style={styles.thresholdCard}>
          <View style={styles.thresholdHeader}>
            <View style={[styles.thresholdDot, { backgroundColor: RISK_LEVEL_COLORS[threshold.level] || threshold.color }]} />
            <Text style={styles.thresholdLevelLabel}>
              {threshold.level.charAt(0).toUpperCase() + threshold.level.slice(1)}
            </Text>
          </View>
          <View style={styles.thresholdInputRow}>
            <View style={styles.thresholdInputWrap}>
              <Text style={styles.thresholdInputLabel}>Min</Text>
              <TextInput
                style={styles.thresholdInput}
                value={String(threshold.minScore)}
                onEndEditing={(e) => {
                  const val = parseInt(e.nativeEvent.text, 10);
                  if (!isNaN(val) && val !== threshold.minScore) {
                    updateThresholdMutation.mutate({ id: threshold.id, minScore: val });
                  }
                }}
                keyboardType="numeric"
                testID={`threshold-min-${threshold.level}`}
              />
            </View>
            <View style={styles.thresholdDivider}>
              <Text style={styles.thresholdDividerText}>to</Text>
            </View>
            <View style={styles.thresholdInputWrap}>
              <Text style={styles.thresholdInputLabel}>Max</Text>
              <TextInput
                style={styles.thresholdInput}
                value={String(threshold.maxScore)}
                onEndEditing={(e) => {
                  const val = parseInt(e.nativeEvent.text, 10);
                  if (!isNaN(val) && val !== threshold.maxScore) {
                    updateThresholdMutation.mutate({ id: threshold.id, maxScore: val });
                  }
                }}
                keyboardType="numeric"
                testID={`threshold-max-${threshold.level}`}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderMeasuresTab = () => (
    <View>
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionTitle}>Protection Measures</Text>
          <Text style={styles.sectionSubtitle}>
            Configure measures suggested per risk level
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowAddMeasureModal(true)}
          testID="add-measure-btn"
        >
          <Plus size={14} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {['low', 'medium', 'high', 'critical'].map((level) => {
        const levelMeasures = groupedMeasures[level] || [];
        if (levelMeasures.length === 0) return null;
        const isExpanded = expandedMeasure === level;

        return (
          <View key={level} style={styles.measureGroupCard}>
            <TouchableOpacity
              style={styles.measureGroupHeader}
              onPress={() => setExpandedMeasure(isExpanded ? null : level)}
              activeOpacity={0.7}
            >
              <View style={[styles.measureGroupDot, { backgroundColor: RISK_LEVEL_COLORS[level] }]} />
              <Text style={styles.measureGroupTitle}>
                {level.charAt(0).toUpperCase() + level.slice(1)} Risk
              </Text>
              <Text style={styles.measureGroupCount}>{levelMeasures.length}</Text>
              {isExpanded ? <ChevronUp size={16} color="#9ca3af" /> : <ChevronDown size={16} color="#9ca3af" />}
            </TouchableOpacity>

            {isExpanded && levelMeasures.map((measure) => (
              <View key={measure.id} style={[styles.measureItemCard, !measure.enabled && styles.measureItemDisabled]}>
                <View style={styles.measureItemTop}>
                  <View style={styles.measureItemInfo}>
                    <Text style={[styles.measureItemLabel, !measure.enabled && styles.measureItemLabelDisabled]}>
                      {measure.measureLabel}
                    </Text>
                    {measure.measureDescription && (
                      <Text style={styles.measureItemDesc}>{measure.measureDescription}</Text>
                    )}
                  </View>
                  <Switch
                    value={measure.enabled}
                    onValueChange={(val) => updateMeasureMutation.mutate({ id: measure.id, enabled: val })}
                    trackColor={{ false: '#e5e5e5', true: '#bfdbfe' }}
                    thumbColor={measure.enabled ? '#1e3a8a' : '#a3a3a3'}
                  />
                </View>
                <View style={styles.measureItemBottom}>
                  <Text style={styles.measureItemType}>{measure.measureType}</Text>
                  <TouchableOpacity
                    onPress={() => handleDeleteMeasure(measure.id, measure.measureLabel)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );

  const renderSeniorityTab = () => (
    <View>
      <View style={styles.sectionHeaderRow}>
        <View>
          <Text style={styles.sectionTitle}>Seniority Ladder</Text>
          <Text style={styles.sectionSubtitle}>
            Define designation hierarchy for gap calculation
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowAddSeniorityModal(true)}
          testID="add-seniority-btn"
        >
          <Plus size={14} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.seniorityLadder}>
        {seniorityLevels.map((s, idx) => (
          <View key={s.id} style={styles.seniorityRow}>
            <View style={styles.seniorityLevelNum}>
              <Text style={styles.seniorityLevelNumText}>{s.numericLevel}</Text>
            </View>
            <View style={styles.seniorityConnector}>
              <View style={[styles.seniorityDot, { backgroundColor: idx < 8 ? '#10b981' : idx < 15 ? '#f59e0b' : '#ef4444' }]} />
              {idx < seniorityLevels.length - 1 && <View style={styles.seniorityLine} />}
            </View>
            <View style={styles.seniorityInfo}>
              <Text style={styles.seniorityLabel}>{s.label}</Text>
              <Text style={styles.seniorityKey}>{s.designationKey}</Text>
            </View>
            <View style={styles.seniorityActions}>
              <TouchableOpacity
                style={styles.seniorityLevelBtn}
                onPress={() => {
                  const newLevel = Math.max(1, s.numericLevel - 1);
                  if (newLevel !== s.numericLevel) {
                    updateSeniorityMutation.mutate({ id: s.id, numericLevel: newLevel });
                  }
                }}
              >
                <Text style={styles.seniorityLevelBtnText}>-</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.seniorityLevelBtn}
                onPress={() => {
                  const newLevel = Math.min(50, s.numericLevel + 1);
                  if (newLevel !== s.numericLevel) {
                    updateSeniorityMutation.mutate({ id: s.id, numericLevel: newLevel });
                  }
                }}
              >
                <Text style={styles.seniorityLevelBtnText}>+</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeleteSeniority(s.id, s.label)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Trash2 size={13} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderAddRuleModal = () => (
    <Modal visible={showAddRuleModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Scoring Rule</Text>
            <TouchableOpacity onPress={() => setShowAddRuleModal(false)}>
              <X size={22} color="#404040" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Rule Key *</Text>
            <TextInput
              style={styles.input}
              value={newRuleKey}
              onChangeText={setNewRuleKey}
              placeholder="e.g. category_discrimination"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Label *</Text>
            <TextInput
              style={styles.input}
              value={newRuleLabel}
              onChangeText={setNewRuleLabel}
              placeholder="Discrimination Category Case"
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={newRuleDesc}
              onChangeText={setNewRuleDesc}
              placeholder="Describe when this rule triggers..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <Text style={styles.inputLabel}>Condition Type</Text>
            <View style={styles.chipRow}>
              {Object.entries(CONDITION_TYPE_LABELS).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[styles.chip, newRuleCondType === key && styles.chipActive]}
                  onPress={() => setNewRuleCondType(key)}
                >
                  <Text style={[styles.chipText, newRuleCondType === key && styles.chipTextActive]}>
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Condition Value</Text>
            <TextInput
              style={styles.input}
              value={newRuleCondValue}
              onChangeText={setNewRuleCondValue}
              placeholder="e.g. posh,discrimination (comma-separated)"
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Weight (points)</Text>
            <TextInput
              style={styles.input}
              value={newRuleWeight}
              onChangeText={setNewRuleWeight}
              placeholder="10"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowAddRuleModal(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleAddRule}
              disabled={addRuleMutation.isPending}
            >
              {addRuleMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Save size={14} color="#fff" />
                  <Text style={styles.modalSaveText}>Add Rule</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderAddMeasureModal = () => (
    <Modal visible={showAddMeasureModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Protection Measure</Text>
            <TouchableOpacity onPress={() => setShowAddMeasureModal(false)}>
              <X size={22} color="#404040" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Risk Level</Text>
            <View style={styles.chipRow}>
              {['low', 'medium', 'high', 'critical'].map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[styles.chip, newMeasureLevel === level && { backgroundColor: RISK_LEVEL_COLORS[level] }]}
                  onPress={() => setNewMeasureLevel(level)}
                >
                  <Text style={[styles.chipText, newMeasureLevel === level && styles.chipTextActive]}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Measure Type *</Text>
            <TextInput
              style={styles.input}
              value={newMeasureType}
              onChangeText={setNewMeasureType}
              placeholder="e.g. desk_relocation"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Label *</Text>
            <TextInput
              style={styles.input}
              value={newMeasureLabel}
              onChangeText={setNewMeasureLabel}
              placeholder="Desk Relocation"
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={newMeasureDesc}
              onChangeText={setNewMeasureDesc}
              placeholder="Describe the protection measure..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowAddMeasureModal(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleAddMeasure}
              disabled={addMeasureMutation.isPending}
            >
              {addMeasureMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Save size={14} color="#fff" />
                  <Text style={styles.modalSaveText}>Add Measure</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderAddSeniorityModal = () => (
    <Modal visible={showAddSeniorityModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Seniority Level</Text>
            <TouchableOpacity onPress={() => setShowAddSeniorityModal(false)}>
              <X size={22} color="#404040" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Designation Key *</Text>
            <TextInput
              style={styles.input}
              value={newSeniorityKey}
              onChangeText={setNewSeniorityKey}
              placeholder="e.g. team_lead"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Label *</Text>
            <TextInput
              style={styles.input}
              value={newSeniorityLabel}
              onChangeText={setNewSeniorityLabel}
              placeholder="Team Lead"
              placeholderTextColor="#9ca3af"
            />

            <Text style={styles.inputLabel}>Numeric Level</Text>
            <TextInput
              style={styles.input}
              value={newSeniorityLevel}
              onChangeText={setNewSeniorityLevel}
              placeholder="5"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowAddSeniorityModal(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleAddSeniority}
              disabled={addSeniorityMutation.isPending}
            >
              {addSeniorityMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Save size={14} color="#fff" />
                  <Text style={styles.modalSaveText}>Add Level</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (configQuery.isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Risk Scoring Config', headerStyle: { backgroundColor: '#0f172a' }, headerTintColor: '#fff' }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Loading configuration...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Risk Scoring Config',
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#fff',
        }}
      />

      <View style={styles.tabBar}>
        {TAB_CONFIG.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            {React.cloneElement(tab.icon as React.ReactElement<any>, {
              color: activeTab === tab.key ? '#fff' : '#94a3b8',
            })}
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'rules' && renderRulesTab()}
        {activeTab === 'thresholds' && renderThresholdsTab()}
        {activeTab === 'measures' && renderMeasuresTab()}
        {activeTab === 'seniority' && renderSeniorityTab()}

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={handleResetDefaults}
          disabled={resetDefaultsMutation.isPending}
          testID="reset-defaults-btn"
        >
          {resetDefaultsMutation.isPending ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <>
              <RotateCcw size={16} color="#ef4444" />
              <Text style={styles.resetBtnText}>Reset All to Defaults</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {renderAddRuleModal()}
      {renderAddMeasureModal()}
      {renderAddSeniorityModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    paddingHorizontal: 8,
    paddingBottom: 8,
    paddingTop: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#94a3b8',
  },
  tabTextActive: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#0f172a',
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#1e3a8a',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#fff',
  },
  configCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  configCardDisabled: {
    opacity: 0.6,
  },
  configCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  configCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  weightBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightBadgeText: {
    fontSize: 13,
    fontWeight: '800' as const,
    color: '#fff',
  },
  configCardTitleWrap: {
    flex: 1,
  },
  configCardTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e293b',
  },
  configCardTitleDisabled: {
    color: '#9ca3af',
  },
  configCardCondType: {
    fontSize: 11,
    color: '#6b7280',
    marginTop: 1,
  },
  configCardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expandedContent: {
    padding: 14,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  ruleDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 17,
    marginBottom: 12,
    marginTop: 8,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f1f5f9',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#6b7280',
  },
  fieldValue: {
    fontSize: 12,
    color: '#374151',
  },
  fieldValueMono: {
    fontSize: 11,
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  weightControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  weightBtn: {
    width: 36,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightBtnText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#1e3a8a',
  },
  weightValue: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#1e293b',
    minWidth: 30,
    textAlign: 'center' as const,
  },
  deleteRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  deleteRowBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  thresholdVisual: {
    flexDirection: 'row',
    height: 40,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  thresholdSegment: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  thresholdSegmentText: {
    fontSize: 9,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 0.5,
  },
  thresholdSegmentRange: {
    fontSize: 8,
    fontWeight: '500' as const,
    color: 'rgba(255,255,255,0.8)',
  },
  thresholdCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  thresholdHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  thresholdDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  thresholdLevelLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e293b',
  },
  thresholdInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  thresholdInputWrap: {
    flex: 1,
  },
  thresholdInputLabel: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#9ca3af',
    marginBottom: 4,
  },
  thresholdInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e293b',
    textAlign: 'center' as const,
  },
  thresholdDivider: {
    paddingTop: 16,
  },
  thresholdDividerText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  measureGroupCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  measureGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 8,
  },
  measureGroupDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  measureGroupTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e293b',
  },
  measureGroupCount: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#6b7280',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  measureItemCard: {
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  measureItemDisabled: {
    opacity: 0.5,
  },
  measureItemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  measureItemInfo: {
    flex: 1,
    marginRight: 8,
  },
  measureItemLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1e293b',
    marginBottom: 2,
  },
  measureItemLabelDisabled: {
    color: '#9ca3af',
  },
  measureItemDesc: {
    fontSize: 11,
    color: '#6b7280',
    lineHeight: 15,
  },
  measureItemBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  measureItemType: {
    fontSize: 10,
    fontWeight: '500' as const,
    color: '#9ca3af',
    fontFamily: 'monospace',
  },
  seniorityLadder: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  seniorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  seniorityLevelNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  seniorityLevelNumText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: '#1e3a8a',
  },
  seniorityConnector: {
    width: 20,
    alignItems: 'center',
  },
  seniorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  seniorityLine: {
    width: 2,
    height: 20,
    backgroundColor: '#e5e7eb',
    marginTop: 2,
    marginBottom: 2,
  },
  seniorityInfo: {
    flex: 1,
    marginLeft: 10,
  },
  seniorityLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1e293b',
  },
  seniorityKey: {
    fontSize: 10,
    color: '#9ca3af',
    fontFamily: 'monospace',
  },
  seniorityActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  seniorityLevelBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seniorityLevelBtnText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#374151',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#0f172a',
  },
  modalBody: {
    padding: 16,
    maxHeight: 400,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  modalSaveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#1e3a8a',
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#fff',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1e293b',
  },
  inputMultiline: {
    minHeight: 72,
    textAlignVertical: 'top' as const,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  chipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  chipTextActive: {
    color: '#fff',
  },
});
