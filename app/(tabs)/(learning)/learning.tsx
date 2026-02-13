import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Video, ClipboardList, Award, ShieldAlert, HardHat, BookOpen, Gift, Megaphone } from 'lucide-react-native';
import { Stack } from 'expo-router';
import PolicyTab from './tabs/policy';
import LearningTab from './tabs/learning-video';
import QuizTab from './tabs/quiz';
import CertificationTab from './tabs/certification';

type Tab = 'policy' | 'learning' | 'quiz' | 'certification';
type TrainingType = 'posh' | 'safety' | 'code_of_conduct' | 'gifts_hospitality' | 'whistle_blower';

export default function LearningScreen() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('policy');
  const [trainingType, setTrainingType] = useState<TrainingType>('posh');
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 375;

  const tabs = [
    { id: 'policy' as const, label: 'Policy', icon: FileText },
    { id: 'learning' as const, label: 'Learning', icon: Video },
    { id: 'quiz' as const, label: 'Quiz', icon: ClipboardList },
    { id: 'certification' as const, label: 'Certification', icon: Award },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: 'Learning & Training' }} />
      
      <View style={[styles.typeSelectorWrapper, { borderBottomColor: theme.colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typeSelectorContent}
        >
          {[
            { id: 'posh' as TrainingType, label: 'POSH Policy', icon: ShieldAlert },
            { id: 'safety' as TrainingType, label: 'Safety Policy', icon: HardHat },
            { id: 'code_of_conduct' as TrainingType, label: 'Code of Conduct', icon: BookOpen },
            { id: 'gifts_hospitality' as TrainingType, label: 'Gifts & Hospitality', icon: Gift },
            { id: 'whistle_blower' as TrainingType, label: 'Whistle Blower', icon: Megaphone },
          ].map((item) => {
            const TypeIcon = item.icon;
            const isActive = trainingType === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.typeButton,
                  isActive && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '15', borderBottomColor: theme.colors.primary }],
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
      
      <View style={[styles.tabBar, { borderBottomColor: theme.colors.border }]}>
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
  },
  typeSelectorContent: {
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    borderRadius: 8,
  },
  typeButtonActive: {
    borderBottomWidth: 3,
  },
  typeButtonText: {
    fontSize: fontSize.sm,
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
