import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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
  Switch,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  Mail,
  Users,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  X,
  Eye,
  UserX,
  Building2,
  MapPin,
  Briefcase,
  Activity,
  Send,
  FileText,
  Zap,
  Lock,
  UserCheck,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ViewMode = 'assessment' | 'list';

interface MeasureItem {
  id: string;
  assessmentId: string;
  type: string;
  label: string;
  description: string;
  selected: boolean;
  selectedBy: string | null;
  selectedAt: string | null;
  implemented: boolean;
  implementedAt: string | null;
  implementedBy: string | null;
  implementationNotes: string | null;
  hrNotified: boolean;
  hrNotifiedAt: string | null;
}

interface TimelineItem {
  id: string;
  eventType: string;
  description: string;
  performedBy: string | null;
  metadata: any;
  createdAt: string;
}

const RISK_COLORS: Record<string, { bg: string; text: string; accent: string; light: string }> = {
  low: { bg: '#ecfdf5', text: '#065f46', accent: '#10b981', light: '#d1fae5' },
  medium: { bg: '#fffbeb', text: '#92400e', accent: '#f59e0b', light: '#fef3c7' },
  high: { bg: '#fef2f2', text: '#991b1b', accent: '#ef4444', light: '#fee2e2' },
  critical: { bg: '#450a0a', text: '#fecaca', accent: '#dc2626', light: '#7f1d1d' },
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending Review', color: '#f59e0b' },
  active: { label: 'Measures Active', color: '#3b82f6' },
  implemented: { label: 'Implemented', color: '#8b5cf6' },
  monitoring: { label: 'Monitoring', color: '#06b6d4' },
  escalated: { label: 'Escalated', color: '#ef4444' },
  closed: { label: 'Closed', color: '#6b7280' },
};

export default function RetaliationProtectionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const caseId = params.caseId as string | undefined;
  const category = (params.category as string) || '';
  const respondentDesignation = (params.respondentDesignation as string) || '';
  const complainantDesignation = (params.complainantDesignation as string) || '';
  const respondentDepartment = (params.respondentDepartment as string) || '';
  const complainantDepartment = (params.complainantDepartment as string) || '';
  const respondentLocation = (params.respondentLocation as string) || '';
  const complainantLocation = (params.complainantLocation as string) || '';
  const severity = (params.severity as string) || '';

  const [viewMode, setViewMode] = useState<ViewMode>(caseId ? 'assessment' : 'list');
  const [selectedMeasureIds, setSelectedMeasureIds] = useState<Set<string>>(new Set());
  const [showHRModal, setShowHRModal] = useState(false);
  const [hrEmail, setHrEmail] = useState('');
  const [hrNotes, setHrNotes] = useState('');
  const [isDirectManager, setIsDirectManager] = useState(false);
  const [showAssessForm, setShowAssessForm] = useState(!caseId);
  const [manualCaseId, setManualCaseId] = useState('');
  const [manualCategory, setManualCategory] = useState('posh');
  const [manualRespondentDesig, setManualRespondentDesig] = useState('');
  const [manualComplainantDesig, setManualComplainantDesig] = useState('');
  const [manualRespondentDept, setManualRespondentDept] = useState('');
  const [manualComplainantDept, setManualComplainantDept] = useState('');
  const [manualRespondentLoc, setManualRespondentLoc] = useState('');
  const [manualComplainantLoc, setManualComplainantLoc] = useState('');
  const [manualSeverity, setManualSeverity] = useState('medium');
  const [expandedTimeline, setExpandedTimeline] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const riskBarAnim = useRef(new Animated.Value(0)).current;

  const activeCaseId = caseId || manualCaseId;

  const assessmentQuery = trpc.posh.retaliation.getAssessment.useQuery(
    { caseId: activeCaseId },
    { enabled: !!activeCaseId && viewMode === 'assessment' }
  );

  const listQuery = trpc.posh.retaliation.listAssessments.useQuery(
    { status: 'all', riskLevel: 'all' },
    { enabled: viewMode === 'list' }
  );

  const assessRiskMutation = trpc.posh.retaliation.assessRisk.useMutation({
    onSuccess: (data) => {
      console.log("[Retaliation] Risk assessed:", data);
      assessmentQuery.refetch();
      setShowAssessForm(false);
      Animated.timing(riskBarAnim, {
        toValue: data.riskScore / 100,
        duration: 1200,
        useNativeDriver: false,
      }).start();
    },
    onError: (err) => {
      Alert.alert('Assessment Error', err.message);
    },
  });

  const selectMeasuresMutation = trpc.posh.retaliation.selectMeasures.useMutation({
    onSuccess: () => {
      assessmentQuery.refetch();
      Alert.alert('Success', 'Protection measures selected successfully.');
    },
    onError: (err) => {
      Alert.alert('Error', err.message);
    },
  });

  const triggerHRMutation = trpc.posh.retaliation.triggerHRNotification.useMutation({
    onSuccess: (data) => {
      assessmentQuery.refetch();
      setShowHRModal(false);
      setHrEmail('');
      setHrNotes('');
      Alert.alert('HR Notified', data.message);
    },
    onError: (err) => {
      Alert.alert('Error', err.message);
    },
  });

  useEffect(() => {
    if (assessmentQuery.data?.assessment) {
      const score = assessmentQuery.data.assessment.riskScore;
      Animated.timing(riskBarAnim, {
        toValue: score / 100,
        duration: 1200,
        useNativeDriver: false,
      }).start();

      const alreadySelected = new Set<string>();
      assessmentQuery.data.measures.forEach((m) => {
        if (m.selected) alreadySelected.add(m.id);
      });
      setSelectedMeasureIds(alreadySelected);
    }
  }, [assessmentQuery.data]);

  useEffect(() => {
    if (assessmentQuery.data?.assessment?.riskLevel === 'critical') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
  }, [assessmentQuery.data?.assessment?.riskLevel]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleAssessRisk = useCallback(() => {
    const targetCaseId = caseId || manualCaseId;
    if (!targetCaseId) {
      Alert.alert('Error', 'Please enter a Case ID');
      return;
    }

    assessRiskMutation.mutate({
      caseId: targetCaseId,
      category: caseId ? category : manualCategory,
      respondentDesignation: caseId ? respondentDesignation : manualRespondentDesig,
      complainantDesignation: caseId ? complainantDesignation : manualComplainantDesig,
      respondentDepartment: caseId ? respondentDepartment : manualRespondentDept,
      complainantDepartment: caseId ? complainantDepartment : manualComplainantDept,
      respondentLocation: caseId ? respondentLocation : manualRespondentLoc,
      complainantLocation: caseId ? complainantLocation : manualComplainantLoc,
      respondentIsDirectManager: isDirectManager,
      severity: caseId ? severity : manualSeverity,
    });
  }, [caseId, manualCaseId, category, manualCategory, respondentDesignation, manualRespondentDesig, complainantDesignation, manualComplainantDesig, respondentDepartment, manualRespondentDept, complainantDepartment, manualComplainantDept, respondentLocation, manualRespondentLoc, complainantLocation, manualComplainantLoc, isDirectManager, severity, manualSeverity]);

  const handleToggleMeasure = useCallback((measureId: string) => {
    setSelectedMeasureIds((prev) => {
      const next = new Set(prev);
      if (next.has(measureId)) {
        next.delete(measureId);
      } else {
        next.add(measureId);
      }
      return next;
    });
  }, []);

  const handleConfirmMeasures = useCallback(() => {
    if (!assessmentQuery.data?.assessment) return;
    if (selectedMeasureIds.size === 0) {
      Alert.alert('Error', 'Please select at least one protection measure.');
      return;
    }
    selectMeasuresMutation.mutate({
      assessmentId: assessmentQuery.data.assessment.id,
      caseId: activeCaseId,
      measureIds: Array.from(selectedMeasureIds),
    });
  }, [assessmentQuery.data, selectedMeasureIds, activeCaseId]);

  const handleTriggerHR = useCallback(() => {
    if (!assessmentQuery.data?.assessment) return;
    const selectedIds = Array.from(selectedMeasureIds);
    if (selectedIds.length === 0) {
      Alert.alert('Error', 'No measures selected to notify HR about.');
      return;
    }
    triggerHRMutation.mutate({
      assessmentId: assessmentQuery.data.assessment.id,
      caseId: activeCaseId,
      measureIds: selectedIds,
      hrEmail: hrEmail || undefined,
      additionalNotes: hrNotes || undefined,
    });
  }, [assessmentQuery.data, selectedMeasureIds, activeCaseId, hrEmail, hrNotes]);

  const assessment = assessmentQuery.data?.assessment;
  const measures = assessmentQuery.data?.measures || [];
  const timeline = assessmentQuery.data?.timeline || [];
  const riskColor = assessment ? RISK_COLORS[assessment.riskLevel] || RISK_COLORS.low : RISK_COLORS.low;
  const statusInfo = assessment ? STATUS_LABELS[assessment.status] || STATUS_LABELS.pending : STATUS_LABELS.pending;

  const hasSelectedMeasures = measures.some((m) => m.selected);
  const hasHRNotified = measures.some((m) => m.hrNotified);

  const riskBarWidth = riskBarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const renderRiskGauge = () => {
    if (!assessment) return null;
    const isCritical = assessment.riskLevel === 'critical';

    return (
      <Animated.View
        style={[
          styles.riskGaugeCard,
          { backgroundColor: riskColor.bg, borderColor: riskColor.accent },
          isCritical && { transform: [{ scale: pulseAnim }] },
        ]}
      >
        <View style={styles.riskGaugeHeader}>
          <View style={styles.riskGaugeIconWrap}>
            {isCritical ? (
              <ShieldAlert size={28} color={riskColor.accent} />
            ) : assessment.riskLevel === 'high' ? (
              <AlertTriangle size={28} color={riskColor.accent} />
            ) : (
              <Shield size={28} color={riskColor.accent} />
            )}
          </View>
          <View style={styles.riskGaugeTitleWrap}>
            <Text style={[styles.riskGaugeTitle, { color: riskColor.text }]}>
              Retaliation Risk
            </Text>
            <View style={[styles.riskLevelBadge, { backgroundColor: riskColor.accent }]}>
              <Text style={styles.riskLevelBadgeText}>
                {assessment.riskLevel.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={[styles.riskScoreBubble, { backgroundColor: riskColor.accent }]}>
            <Text style={styles.riskScoreText}>{assessment.riskScore}</Text>
            <Text style={styles.riskScoreLabel}>/100</Text>
          </View>
        </View>

        <View style={styles.riskBarContainer}>
          <View style={styles.riskBarTrack}>
            <Animated.View
              style={[
                styles.riskBarFill,
                {
                  width: riskBarWidth,
                  backgroundColor: riskColor.accent,
                },
              ]}
            />
          </View>
          <View style={styles.riskBarLabels}>
            <Text style={[styles.riskBarLabel, { color: riskColor.text }]}>Low</Text>
            <Text style={[styles.riskBarLabel, { color: riskColor.text }]}>Medium</Text>
            <Text style={[styles.riskBarLabel, { color: riskColor.text }]}>High</Text>
            <Text style={[styles.riskBarLabel, { color: riskColor.text }]}>Critical</Text>
          </View>
        </View>

        <View style={[styles.statusRow, { borderTopColor: riskColor.light }]}>
          <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
          <Text style={[styles.statusLabel, { color: riskColor.text }]}>{statusInfo.label}</Text>
        </View>
      </Animated.View>
    );
  };

  const renderRiskFactors = () => {
    if (!assessment || !assessment.riskFactors?.length) return null;

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Eye size={18} color="#1e3a8a" />
          <Text style={styles.sectionTitle}>Risk Factors Identified</Text>
        </View>
        {assessment.riskFactors.map((factor: string, idx: number) => (
          <View key={idx} style={styles.factorRow}>
            <View style={[styles.factorDot, { backgroundColor: riskColor.accent }]} />
            <Text style={styles.factorText}>{factor}</Text>
          </View>
        ))}
        <View style={styles.contextRow}>
          {assessment.sameLocation && (
            <View style={styles.contextChip}>
              <MapPin size={12} color="#6b7280" />
              <Text style={styles.contextChipText}>Same Location</Text>
            </View>
          )}
          {assessment.sameDepartment && (
            <View style={styles.contextChip}>
              <Building2 size={12} color="#6b7280" />
              <Text style={styles.contextChipText}>Same Dept</Text>
            </View>
          )}
          {assessment.respondentIsDirectManager && (
            <View style={styles.contextChip}>
              <Briefcase size={12} color="#ef4444" />
              <Text style={[styles.contextChipText, { color: '#ef4444' }]}>Direct Manager</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderMeasures = () => {
    if (!measures.length) return null;

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <ShieldCheck size={18} color="#1e3a8a" />
          <Text style={styles.sectionTitle}>Suggested Protection Measures</Text>
        </View>
        <Text style={styles.sectionSubtitle}>
          Select the measures to implement for this case
        </Text>

        {measures.map((measure) => {
          const isSelected = selectedMeasureIds.has(measure.id);
          const isHRNotified = measure.hrNotified;

          return (
            <TouchableOpacity
              key={measure.id}
              style={[
                styles.measureCard,
                isSelected && styles.measureCardSelected,
                isHRNotified && styles.measureCardNotified,
              ]}
              onPress={() => handleToggleMeasure(measure.id)}
              activeOpacity={0.7}
              testID={`measure-${measure.type}`}
            >
              <View style={styles.measureCheckWrap}>
                <View
                  style={[
                    styles.measureCheck,
                    isSelected && styles.measureCheckActive,
                    isHRNotified && styles.measureCheckNotified,
                  ]}
                >
                  {(isSelected || isHRNotified) && (
                    <CheckCircle size={16} color="#fff" />
                  )}
                </View>
              </View>
              <View style={styles.measureContent}>
                <Text style={styles.measureLabel}>{measure.label}</Text>
                <Text style={styles.measureDescription}>{measure.description}</Text>
                {isHRNotified && (
                  <View style={styles.hrNotifiedBadge}>
                    <Mail size={10} color="#8b5cf6" />
                    <Text style={styles.hrNotifiedText}>HR Notified</Text>
                  </View>
                )}
              </View>
              {isSelected && !isHRNotified && (
                <View style={styles.measureSelectedIcon}>
                  <Zap size={14} color="#3b82f6" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={styles.measureActions}>
          <TouchableOpacity
            style={[styles.confirmBtn, selectedMeasureIds.size === 0 && styles.confirmBtnDisabled]}
            onPress={handleConfirmMeasures}
            disabled={selectMeasuresMutation.isPending || selectedMeasureIds.size === 0}
            testID="confirm-measures-btn"
          >
            {selectMeasuresMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <CheckCircle size={16} color="#fff" />
                <Text style={styles.confirmBtnText}>
                  Confirm {selectedMeasureIds.size} Measure{selectedMeasureIds.size !== 1 ? 's' : ''}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderHRTrigger = () => {
    if (!assessment || !hasSelectedMeasures) return null;

    return (
      <View style={styles.hrTriggerCard}>
        <View style={styles.hrTriggerHeader}>
          <Mail size={20} color="#7c3aed" />
          <Text style={styles.hrTriggerTitle}>Notify HR</Text>
        </View>
        <Text style={styles.hrTriggerDesc}>
          Send the selected protection measures to HR for implementation. This will generate a formal notification email.
        </Text>

        {hasHRNotified && (
          <View style={styles.hrAlreadyNotified}>
            <CheckCircle size={14} color="#059669" />
            <Text style={styles.hrAlreadyNotifiedText}>
              HR has been notified for some measures
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.hrTriggerBtn}
          onPress={() => setShowHRModal(true)}
          testID="trigger-hr-btn"
        >
          <Send size={16} color="#fff" />
          <Text style={styles.hrTriggerBtnText}>Trigger Mail to HR</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderTimeline = () => {
    if (!timeline.length) return null;

    const visibleTimeline = expandedTimeline ? timeline : timeline.slice(0, 3);

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Activity size={18} color="#1e3a8a" />
          <Text style={styles.sectionTitle}>Protection Timeline</Text>
        </View>

        {visibleTimeline.map((item, idx) => (
          <View key={item.id} style={styles.timelineRow}>
            <View style={styles.timelineDotLine}>
              <View style={[styles.timelineDot, {
                backgroundColor:
                  item.eventType === 'risk_assessed' ? '#3b82f6' :
                  item.eventType === 'measures_selected' ? '#8b5cf6' :
                  item.eventType === 'hr_notified' ? '#059669' : '#6b7280',
              }]} />
              {idx < visibleTimeline.length - 1 && <View style={styles.timelineLine} />}
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineEventType}>
                {item.eventType.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
              </Text>
              <Text style={styles.timelineDesc}>{item.description}</Text>
              <View style={styles.timelineMeta}>
                <Clock size={10} color="#9ca3af" />
                <Text style={styles.timelineDate}>
                  {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'N/A'}
                </Text>
                {item.performedBy && (
                  <Text style={styles.timelineActor}>by {item.performedBy}</Text>
                )}
              </View>
            </View>
          </View>
        ))}

        {timeline.length > 3 && (
          <TouchableOpacity
            style={styles.expandBtn}
            onPress={() => setExpandedTimeline(!expandedTimeline)}
          >
            {expandedTimeline ? <ChevronUp size={16} color="#3b82f6" /> : <ChevronDown size={16} color="#3b82f6" />}
            <Text style={styles.expandBtnText}>
              {expandedTimeline ? 'Show Less' : `Show All (${timeline.length})`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderAssessForm = () => {
    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <ShieldAlert size={18} color="#1e3a8a" />
          <Text style={styles.sectionTitle}>
            {caseId ? 'Run Risk Assessment' : 'New Risk Assessment'}
          </Text>
        </View>

        {!caseId && (
          <>
            <Text style={styles.inputLabel}>Case ID *</Text>
            <TextInput
              style={styles.input}
              value={manualCaseId}
              onChangeText={setManualCaseId}
              placeholder="Enter case ID"
              placeholderTextColor="#9ca3af"
              testID="case-id-input"
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.chipRow}>
              {['posh', 'safety'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, manualCategory === cat && styles.chipActive]}
                  onPress={() => setManualCategory(cat)}
                >
                  <Text style={[styles.chipText, manualCategory === cat && styles.chipTextActive]}>
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Severity</Text>
            <View style={styles.chipRow}>
              {['low', 'medium', 'high', 'critical'].map((sev) => (
                <TouchableOpacity
                  key={sev}
                  style={[styles.chip, manualSeverity === sev && styles.chipActive]}
                  onPress={() => setManualSeverity(sev)}
                >
                  <Text style={[styles.chipText, manualSeverity === sev && styles.chipTextActive]}>
                    {sev.charAt(0).toUpperCase() + sev.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Respondent Designation</Text>
                <TextInput
                  style={styles.input}
                  value={manualRespondentDesig}
                  onChangeText={setManualRespondentDesig}
                  placeholder="e.g. Senior Manager"
                  placeholderTextColor="#9ca3af"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Complainant Designation</Text>
                <TextInput
                  style={styles.input}
                  value={manualComplainantDesig}
                  onChangeText={setManualComplainantDesig}
                  placeholder="e.g. Associate"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Respondent Dept</Text>
                <TextInput
                  style={styles.input}
                  value={manualRespondentDept}
                  onChangeText={setManualRespondentDept}
                  placeholder="Department"
                  placeholderTextColor="#9ca3af"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Complainant Dept</Text>
                <TextInput
                  style={styles.input}
                  value={manualComplainantDept}
                  onChangeText={setManualComplainantDept}
                  placeholder="Department"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Respondent Location</Text>
                <TextInput
                  style={styles.input}
                  value={manualRespondentLoc}
                  onChangeText={setManualRespondentLoc}
                  placeholder="Location"
                  placeholderTextColor="#9ca3af"
                />
              </View>
              <View style={styles.inputHalf}>
                <Text style={styles.inputLabel}>Complainant Location</Text>
                <TextInput
                  style={styles.input}
                  value={manualComplainantLoc}
                  onChangeText={setManualComplainantLoc}
                  placeholder="Location"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
          </>
        )}

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Respondent is complainant's direct manager?</Text>
          <Switch
            value={isDirectManager}
            onValueChange={setIsDirectManager}
            trackColor={{ false: '#d4d4d4', true: '#bfdbfe' }}
            thumbColor={isDirectManager ? '#1e3a8a' : '#a3a3a3'}
          />
        </View>

        <TouchableOpacity
          style={[styles.assessBtn, assessRiskMutation.isPending && styles.assessBtnDisabled]}
          onPress={handleAssessRisk}
          disabled={assessRiskMutation.isPending}
          testID="assess-risk-btn"
        >
          {assessRiskMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Zap size={18} color="#fff" />
              <Text style={styles.assessBtnText}>Run Risk Assessment</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderListView = () => {
    if (listQuery.isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
          <Text style={styles.loadingText}>Loading assessments...</Text>
        </View>
      );
    }

    const listData = listQuery.data;
    if (!listData) return null;

    return (
      <>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: '#fef2f2' }]}>
            <Text style={[styles.summaryValue, { color: '#991b1b' }]}>{listData.summary.critical}</Text>
            <Text style={styles.summaryLabel}>Critical</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#fff7ed' }]}>
            <Text style={[styles.summaryValue, { color: '#9a3412' }]}>{listData.summary.high}</Text>
            <Text style={styles.summaryLabel}>High</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#eff6ff' }]}>
            <Text style={[styles.summaryValue, { color: '#1e3a8a' }]}>{listData.summary.active}</Text>
            <Text style={styles.summaryLabel}>Active</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: '#f5f5f5' }]}>
            <Text style={[styles.summaryValue, { color: '#404040' }]}>{listData.summary.total}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
        </View>

        {listData.assessments.length === 0 ? (
          <View style={styles.emptyState}>
            <Shield size={48} color="#d4d4d4" />
            <Text style={styles.emptyTitle}>No Assessments Yet</Text>
            <Text style={styles.emptyDesc}>
              Run a retaliation risk assessment from a case detail or use the form above.
            </Text>
          </View>
        ) : (
          listData.assessments.map((item) => {
            const itemColor = RISK_COLORS[item.riskLevel] || RISK_COLORS.low;
            const itemStatus = STATUS_LABELS[item.status] || STATUS_LABELS.pending;

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.listCard}
                onPress={() => {
                  setManualCaseId(item.caseId);
                  setViewMode('assessment');
                }}
                activeOpacity={0.7}
              >
                <View style={styles.listCardHeader}>
                  <View style={[styles.listRiskBadge, { backgroundColor: itemColor.accent }]}>
                    <Text style={styles.listRiskBadgeText}>{item.riskLevel.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.listCaseId}>Case: {item.caseId}</Text>
                  <ArrowRight size={16} color="#9ca3af" />
                </View>
                <View style={styles.listCardBody}>
                  <View style={styles.listCardMeta}>
                    <Text style={styles.listMetaLabel}>Score: {item.riskScore}/100</Text>
                    <View style={[styles.listStatusDot, { backgroundColor: itemStatus.color }]} />
                    <Text style={styles.listMetaLabel}>{itemStatus.label}</Text>
                  </View>
                  <Text style={styles.listMetaLabel}>
                    {item.selectedMeasures}/{item.totalMeasures} measures selected
                    {item.hrNotifiedMeasures > 0 ? ` · ${item.hrNotifiedMeasures} HR notified` : ''}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </>
    );
  };

  const renderHRModal = () => (
    <Modal visible={showHRModal} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Notify HR</Text>
            <TouchableOpacity onPress={() => setShowHRModal(false)}>
              <X size={22} color="#404040" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.modalInfoBox}>
              <Mail size={16} color="#7c3aed" />
              <Text style={styles.modalInfoText}>
                This will trigger a formal notification to HR with the selected protection measures for implementation.
              </Text>
            </View>

            <Text style={styles.inputLabel}>HR Email Address</Text>
            <TextInput
              style={styles.input}
              value={hrEmail}
              onChangeText={setHrEmail}
              placeholder="hr@company.com"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
              testID="hr-email-input"
            />

            <Text style={styles.inputLabel}>Additional Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              value={hrNotes}
              onChangeText={setHrNotes}
              placeholder="Any additional context for HR..."
              placeholderTextColor="#9ca3af"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Text style={styles.modalSectionLabel}>Selected Measures:</Text>
            {measures
              .filter((m) => selectedMeasureIds.has(m.id))
              .map((m) => (
                <View key={m.id} style={styles.modalMeasureRow}>
                  <CheckCircle size={14} color="#059669" />
                  <Text style={styles.modalMeasureText}>{m.label}</Text>
                </View>
              ))}
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setShowHRModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSendBtn}
              onPress={handleTriggerHR}
              disabled={triggerHRMutation.isPending}
              testID="send-hr-notification-btn"
            >
              {triggerHRMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Send size={14} color="#fff" />
                  <Text style={styles.modalSendText}>Send to HR</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Retaliation Protection',
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#fff',
        }}
      />

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'assessment' && styles.tabActive]}
          onPress={() => setViewMode('assessment')}
        >
          <Shield size={16} color={viewMode === 'assessment' ? '#fff' : '#94a3b8'} />
          <Text style={[styles.tabText, viewMode === 'assessment' && styles.tabTextActive]}>
            Assessment
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'list' && styles.tabActive]}
          onPress={() => setViewMode('list')}
        >
          <FileText size={16} color={viewMode === 'list' ? '#fff' : '#94a3b8'} />
          <Text style={[styles.tabText, viewMode === 'list' && styles.tabTextActive]}>
            All Assessments
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {viewMode === 'assessment' ? (
          <>
            {(!assessment || showAssessForm) && renderAssessForm()}

            {assessmentQuery.isLoading && activeCaseId ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1e3a8a" />
                <Text style={styles.loadingText}>Loading assessment...</Text>
              </View>
            ) : assessment ? (
              <Animated.View style={{ opacity: slideAnim, transform: [{ translateY: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
                {!showAssessForm && (
                  <TouchableOpacity
                    style={styles.reassessBtn}
                    onPress={() => setShowAssessForm(true)}
                  >
                    <Zap size={14} color="#1e3a8a" />
                    <Text style={styles.reassessBtnText}>Re-assess Risk</Text>
                  </TouchableOpacity>
                )}

                {renderRiskGauge()}
                {renderRiskFactors()}
                {renderMeasures()}
                {renderHRTrigger()}
                {renderTimeline()}
              </Animated.View>
            ) : !showAssessForm ? (
              <View style={styles.emptyState}>
                <Shield size={48} color="#d4d4d4" />
                <Text style={styles.emptyTitle}>No Assessment Found</Text>
                <Text style={styles.emptyDesc}>
                  Enter a case ID and run a risk assessment to get started.
                </Text>
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() => setShowAssessForm(true)}
                >
                  <Text style={styles.emptyBtnText}>Start Assessment</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </>
        ) : (
          renderListView()
        )}
      </ScrollView>

      {renderHRModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingBottom: 8,
    paddingTop: 4,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabActive: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    fontSize: 13,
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
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  riskGaugeCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1.5,
  },
  riskGaugeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  riskGaugeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  riskGaugeTitleWrap: {
    flex: 1,
  },
  riskGaugeTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    marginBottom: 4,
  },
  riskLevelBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  riskLevelBadgeText: {
    fontSize: 11,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 1,
  },
  riskScoreBubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riskScoreText: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: '#fff',
    lineHeight: 20,
  },
  riskScoreLabel: {
    fontSize: 9,
    fontWeight: '600' as const,
    color: 'rgba(255,255,255,0.7)',
  },
  riskBarContainer: {
    marginBottom: 12,
  },
  riskBarTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  riskBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  riskBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  riskBarLabel: {
    fontSize: 9,
    fontWeight: '500' as const,
    opacity: 0.6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#1e293b',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 12,
    marginTop: -4,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f1f5f9',
  },
  factorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  factorText: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  contextRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  contextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
  },
  contextChipText: {
    fontSize: 11,
    fontWeight: '500' as const,
    color: '#6b7280',
  },
  measureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#fafafa',
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: '#e5e5e5',
  },
  measureCardSelected: {
    backgroundColor: '#eff6ff',
    borderColor: '#3b82f6',
  },
  measureCardNotified: {
    backgroundColor: '#faf5ff',
    borderColor: '#8b5cf6',
  },
  measureCheckWrap: {
    marginRight: 12,
    marginTop: 2,
  },
  measureCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d4d4d4',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  measureCheckActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  measureCheckNotified: {
    backgroundColor: '#8b5cf6',
    borderColor: '#8b5cf6',
  },
  measureContent: {
    flex: 1,
  },
  measureLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e293b',
    marginBottom: 2,
  },
  measureDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  measureSelectedIcon: {
    marginLeft: 8,
    marginTop: 4,
  },
  hrNotifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#ede9fe',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  hrNotifiedText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#7c3aed',
  },
  measureActions: {
    marginTop: 8,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#1e3a8a',
  },
  confirmBtnDisabled: {
    opacity: 0.4,
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  hrTriggerCard: {
    backgroundColor: '#faf5ff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9d5ff',
  },
  hrTriggerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  hrTriggerTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#581c87',
  },
  hrTriggerDesc: {
    fontSize: 12,
    color: '#6b21a8',
    lineHeight: 17,
    marginBottom: 12,
  },
  hrAlreadyNotified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
  },
  hrAlreadyNotifiedText: {
    fontSize: 12,
    fontWeight: '500' as const,
    color: '#065f46',
  },
  hrTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
  },
  hrTriggerBtnText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  timelineDotLine: {
    alignItems: 'center',
    width: 20,
    marginRight: 12,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginTop: 4,
    marginBottom: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 16,
  },
  timelineEventType: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#1e293b',
    marginBottom: 2,
  },
  timelineDesc: {
    fontSize: 12,
    color: '#4b5563',
    lineHeight: 16,
    marginBottom: 4,
  },
  timelineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timelineDate: {
    fontSize: 10,
    color: '#9ca3af',
  },
  timelineActor: {
    fontSize: 10,
    color: '#9ca3af',
    marginLeft: 4,
  },
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  expandBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#3b82f6',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 4,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d4d4d4',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1e293b',
    backgroundColor: '#fff',
  },
  inputMultiline: {
    minHeight: 80,
    paddingTop: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  chipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#64748b',
  },
  chipTextActive: {
    color: '#fff',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#374151',
    flex: 1,
    marginRight: 12,
  },
  assessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    marginTop: 16,
  },
  assessBtnDisabled: {
    opacity: 0.6,
  },
  assessBtnText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#fff',
  },
  reassessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    marginBottom: 12,
  },
  reassessBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '800' as const,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: '#6b7280',
    marginTop: 2,
  },
  listCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  listCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  listRiskBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  listRiskBadgeText: {
    fontSize: 10,
    fontWeight: '800' as const,
    color: '#fff',
    letterSpacing: 0.5,
  },
  listCaseId: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1e293b',
  },
  listCardBody: {
    gap: 4,
  },
  listCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  listMetaLabel: {
    fontSize: 11,
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#374151',
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 32,
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#fff',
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: '#1e293b',
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  modalInfoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#faf5ff',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    marginBottom: 4,
  },
  modalInfoText: {
    flex: 1,
    fontSize: 12,
    color: '#6b21a8',
    lineHeight: 17,
  },
  modalSectionLabel: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  modalMeasureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  modalMeasureText: {
    fontSize: 13,
    color: '#374151',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  modalCancelBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  modalSendBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#7c3aed',
  },
  modalSendText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
