import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Video, ClipboardList, Award, ShieldAlert, HardHat, BookOpen, Gift, Megaphone, Lock, CheckCircle2 } from 'lucide-react-native';
import { Stack } from 'expo-router';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

import PolicyTab from './tabs/policy';
import LearningTab from './tabs/learning-video';
import QuizTab from './tabs/quiz';
import CertificationTab from './tabs/certification';

type Tab = 'policy' | 'learning' | 'quiz' | 'certification';

const ICON_MAP: Record<string, any> = {
  ShieldAlert,
  HardHat,
  BookOpen,
  Gift,
  Megaphone,
  FileText,
};

const DEFAULT_POLICY_TYPES = [
  { id: 'posh', label: 'POSH Policy', color: '#ef4444', icon: 'ShieldAlert' },
  /*{ id: 'safety', label: 'Safety Policy', color: '#f59e0b', icon: 'HardHat' },*/
  { id: 'code-of-conduct', label: 'Code of Conduct', color: '#3b82f6', icon: 'BookOpen' },
  { id: 'gifts-hospitality', label: 'Gifts & Hospitality', color: '#8b5cf6', icon: 'Gift' },
  { id: 'whistle-blower', label: 'Whistle Blower', color: '#10b981', icon: 'Megaphone' },
];

export default function LearningScreen() {
  const { theme } = useTheme();
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('policy');
  const [trainingType, setTrainingType] = useState<string>('posh');
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 375;
  const insets = useSafeAreaInsets();

  const progressQuery = trpc.learning.getPolicyProgress.useQuery(undefined, {
    enabled: isAuthenticated && !!user && user.role !== 'admin',
    retry: 1,
  });

  const policyProgress = progressQuery.data?.policies ?? [];
  const completedCount = progressQuery.data?.completedCount ?? 0;
  const totalPolicies = progressQuery.data?.totalPolicies ?? 4;
  const allPoliciesPassed = progressQuery.data?.allPoliciesPassed ?? false;

  const progressMap = useMemo(() => {
    const map: Record<string, { unlocked: boolean; passed: boolean; score: number }> = {};
    policyProgress.forEach((p) => {
      map[p.policyId] = { unlocked: p.unlocked, passed: p.passed, score: p.score };
    });
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(policyProgress)]);

  const handleSelectPolicy = useCallback((policyId: string) => {
    const progress = progressMap[policyId];
    if (isAuthenticated && progress && !progress.unlocked) {
      Alert.alert(
        'Policy Locked',
        'Please complete the previous policy with a score of 80% or higher to unlock this one.',
        [{ text: 'OK' }]
      );
      return;
    }
    setTrainingType(policyId);
    setActiveTab('policy');
  }, [progressMap, isAuthenticated]);

  const handleNavigateToPolicy = useCallback((policyId: string) => {
    setTrainingType(policyId);
    setActiveTab('policy');
  }, []);

  const tabs = [
    { id: 'policy' as const, label: 'Policy', icon: FileText },
    { id: 'learning' as const, label: 'Learning', icon: Video },
    { id: 'quiz' as const, label: 'Quiz', icon: ClipboardList },
    { id: 'certification' as const, label: 'Certification', icon: Award },
  ];

  const overallProgress = totalPolicies > 0 ? (completedCount / totalPolicies) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'Learning & Training' }} />

      {isAuthenticated && user && user.role !== 'admin' && (
        <View style={[styles.progressBanner, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
          <View style={styles.progressInfo}>
            <Text style={[styles.progressLabel, { color: theme.colors.foreground }]}>
              Overall Progress
            </Text>
            <Text style={[styles.progressCount, { color: theme.colors.mutedForeground }]}>
              {completedCount} of {totalPolicies} policies completed
            </Text>
          </View>
          <View style={[styles.progressBarOuter, { backgroundColor: theme.colors.muted }]}>
            <View
              style={[
                styles.progressBarInner,
                {
                  backgroundColor: allPoliciesPassed ? '#10b981' : theme.colors.primary,
                  width: `${overallProgress}%`,
                },
              ]}
            />
          </View>
          {allPoliciesPassed && (
            <View style={styles.allCompleteRow}>
              <CheckCircle2 size={16} color="#10b981" />
              <Text style={[styles.allCompleteText, { color: '#10b981' }]}>
                All policies completed! Certificate available.
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={[styles.typeSelectorWrapper, { borderBottomColor: theme.colors.border, backgroundColor: theme.colors.background }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typeSelectorContent}
        >
          {DEFAULT_POLICY_TYPES.map((item) => {
            const TypeIcon = ICON_MAP[item.icon] ?? FileText;
            const isActive = trainingType === item.id;
            const progress = progressMap[item.id];
            const isLocked = isAuthenticated && progress && !progress.unlocked;
            const isPassed = progress?.passed && progress?.score >= 80;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.typeButton,
                  { borderColor: theme.colors.border },
                  isActive && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '12', borderColor: theme.colors.primary }],
                  isLocked && { opacity: 0.5 },
                ]}
                onPress={() => handleSelectPolicy(item.id)}
                activeOpacity={0.7}
              >
                {isLocked ? (
                  <Lock size={16} color={theme.colors.mutedForeground} />
                ) : isPassed ? (
                  <CheckCircle2 size={16} color="#10b981" />
                ) : (
                  <TypeIcon
                    size={18}
                    color={isActive ? theme.colors.primary : theme.colors.mutedForeground}
                  />
                )}
                <Text
                  style={[
                    styles.typeButtonText,
                    {
                      color: isActive ? theme.colors.primary : theme.colors.mutedForeground,
                      fontWeight: isActive ? (fontWeight.semibold as any) : (fontWeight.normal as any),
                    },
                  ]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
                {isPassed && (
                  <View style={[styles.scoreBadge, { backgroundColor: '#10b981' + '20' }]}>
                    <Text style={[styles.scoreBadgeText, { color: '#10b981' }]}>
                      {progress.score}%
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      
      <View style={[styles.tabBar, { borderBottomColor: theme.colors.border, backgroundColor: theme.colors.background }]}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBarContent}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tab,
                  isSmallScreen && styles.tabSmall,
                  isActive && { borderBottomColor: theme.colors.primary, borderBottomWidth: 2 },
                ]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}
              >
                <Icon
                  size={isSmallScreen ? 18 : 20}
                  color={isActive ? theme.colors.primary : theme.colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.tabText,
                    isSmallScreen && styles.tabTextSmall,
                    {
                      color: isActive ? theme.colors.primary : theme.colors.mutedForeground,
                      fontWeight: isActive ? (fontWeight.semibold as any) : (fontWeight.normal as any),
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={[styles.languageSelector, { borderBottomColor: theme.colors.border }]}>
        <LanguageSwitcher />
      </View>

      <View style={styles.content}>
        {activeTab === 'policy' && <PolicyTab trainingType={trainingType} />}
        {activeTab === 'learning' && <LearningTab trainingType={trainingType} />}
        {activeTab === 'quiz' && (
          <QuizTab
            trainingType={trainingType}
            onNavigateToPolicy={handleNavigateToPolicy}
            onRefreshProgress={() => progressQuery.refetch()}
          />
        )}
        {activeTab === 'certification' && <CertificationTab trainingType={trainingType} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  progressBanner: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    gap: 6,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
  },
  progressCount: {
    fontSize: fontSize.xs,
  },
  progressBarOuter: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarInner: {
    height: '100%',
    borderRadius: 3,
  },
  allCompleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  allCompleteText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium as any,
  },
  typeSelectorWrapper: {
    borderBottomWidth: 1,
    paddingVertical: spacing.sm,
  },
  languageSelector: {
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
  },
  typeSelectorContent: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
    alignItems: 'center',
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeButtonActive: {
    borderWidth: 1,
  },
  typeButtonText: {
    fontSize: fontSize.xs,
  },
  scoreBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  scoreBadgeText: {
    fontSize: 10,
    fontWeight: fontWeight.bold as any,
  },
  tabBar: {
    borderBottomWidth: 1,
  },
  tabBarContent: {
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginRight: spacing.xs,
    minHeight: 44,
  },
  tabSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  tabText: {
    fontSize: fontSize.sm,
  },
  tabTextSmall: {
    fontSize: fontSize.xs,
  },
  content: {
    flex: 1,
  },
});
