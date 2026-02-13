import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Video, ClipboardList, Award, ShieldAlert, HardHat, BookOpen, Gift } from 'lucide-react-native';
import { Stack } from 'expo-router';
import PolicyTab from './tabs/policy';
import LearningTab from './tabs/learning-video';
import QuizTab from './tabs/quiz';
import CertificationTab from './tabs/certification';

type Tab = 'policy' | 'learning' | 'quiz' | 'certification';
type TrainingType = 'posh' | 'safety' | 'code_of_conduct' | 'gifts_hospitality';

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
      
      <View style={[styles.typeSelector, { borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            trainingType === 'posh' && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '15', borderBottomColor: theme.colors.primary }],
          ]}
          onPress={() => setTrainingType('posh')}
          activeOpacity={0.7}
        >
          <ShieldAlert
            size={20}
            color={trainingType === 'posh' ? theme.colors.primary : theme.colors.mutedForeground}
          />
          <Text
            style={[
              styles.typeButtonText,
              {
                color: trainingType === 'posh' ? theme.colors.primary : theme.colors.mutedForeground,
                fontWeight: trainingType === 'posh' ? (fontWeight.semibold as any) : (fontWeight.normal as any),
              },
            ]}
          >
            POSH
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            trainingType === 'safety' && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '15', borderBottomColor: theme.colors.primary }],
          ]}
          onPress={() => setTrainingType('safety')}
          activeOpacity={0.7}
        >
          <HardHat
            size={20}
            color={trainingType === 'safety' ? theme.colors.primary : theme.colors.mutedForeground}
          />
          <Text
            style={[
              styles.typeButtonText,
              {
                color: trainingType === 'safety' ? theme.colors.primary : theme.colors.mutedForeground,
                fontWeight: trainingType === 'safety' ? (fontWeight.semibold as any) : (fontWeight.normal as any),
              },
            ]}
          >
            Safety
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            trainingType === 'code_of_conduct' && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '15', borderBottomColor: theme.colors.primary }],
          ]}
          onPress={() => setTrainingType('code_of_conduct')}
          activeOpacity={0.7}
        >
          <BookOpen
            size={20}
            color={trainingType === 'code_of_conduct' ? theme.colors.primary : theme.colors.mutedForeground}
          />
          <Text
            style={[
              styles.typeButtonText,
              {
                color: trainingType === 'code_of_conduct' ? theme.colors.primary : theme.colors.mutedForeground,
                fontWeight: trainingType === 'code_of_conduct' ? (fontWeight.semibold as any) : (fontWeight.normal as any),
              },
            ]}
            numberOfLines={1}
          >
            Code of Conduct
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.typeButton,
            trainingType === 'gifts_hospitality' && [styles.typeButtonActive, { backgroundColor: theme.colors.primary + '15', borderBottomColor: theme.colors.primary }],
          ]}
          onPress={() => setTrainingType('gifts_hospitality')}
          activeOpacity={0.7}
        >
          <Gift
            size={20}
            color={trainingType === 'gifts_hospitality' ? theme.colors.primary : theme.colors.mutedForeground}
          />
          <Text
            style={[
              styles.typeButtonText,
              {
                color: trainingType === 'gifts_hospitality' ? theme.colors.primary : theme.colors.mutedForeground,
                fontWeight: trainingType === 'gifts_hospitality' ? (fontWeight.semibold as any) : (fontWeight.normal as any),
              },
            ]}
            numberOfLines={1}
          >
            Gifts Policy
          </Text>
        </TouchableOpacity>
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
  typeSelector: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: spacing.sm,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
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
