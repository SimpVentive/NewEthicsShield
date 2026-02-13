import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Video, ClipboardList, Award, ShieldAlert, HardHat, BookOpen, Gift, Megaphone } from 'lucide-react-native';
import { Stack } from 'expo-router';
import { trpc } from '@/lib/trpc';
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
  { id: 'safety', label: 'Safety Policy', color: '#f59e0b', icon: 'HardHat' },
  { id: 'code-of-conduct', label: 'Code of Conduct', color: '#3b82f6', icon: 'BookOpen' },
  { id: 'gifts-hospitality', label: 'Gifts & Hospitality', color: '#8b5cf6', icon: 'Gift' },
  { id: 'whistle-blower', label: 'Whistle Blower', color: '#10b981', icon: 'Megaphone' },
];

export default function LearningScreen() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('policy');
  const [trainingType, setTrainingType] = useState<string>('posh');
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 375;
  const insets = useSafeAreaInsets();

  const policyTypesQuery = trpc.learning.admin.listPolicyTypes.useQuery(undefined, {
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const policyTypes = policyTypesQuery.data?.types ?? DEFAULT_POLICY_TYPES;

  const tabs = [
    { id: 'policy' as const, label: 'Policy', icon: FileText },
    { id: 'learning' as const, label: 'Learning', icon: Video },
    { id: 'quiz' as const, label: 'Quiz', icon: ClipboardList },
    { id: 'certification' as const, label: 'Certification', icon: Award },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'Learning & Training' }} />
      
      <View style={[styles.typeSelectorWrapper, { borderBottomColor: theme.colors.border, backgroundColor: theme.colors.background }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typeSelectorContent}
        >
          {policyTypes.map((item) => {
            const TypeIcon = ICON_MAP[item.icon] ?? FileText;
            const isActive = trainingType === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.typeButton,
                  { borderColor: theme.colors.border },
                  isActive && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '12', borderColor: theme.colors.primary }],
                ]}
                onPress={() => setTrainingType(item.id)}
                activeOpacity={0.7}
              >
                <TypeIcon
                  size={18}
                  color={isActive ? theme.colors.primary : theme.colors.mutedForeground}
                />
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

      <View style={styles.content}>
        {activeTab === 'policy' && <PolicyTab trainingType={trainingType} />}
        {activeTab === 'learning' && <LearningTab trainingType={trainingType} />}
        {activeTab === 'quiz' && <QuizTab trainingType={trainingType} />}
        {activeTab === 'certification' && <CertificationTab trainingType={trainingType} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  typeSelectorWrapper: {
    borderBottomWidth: 1,
    paddingVertical: spacing.sm,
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
