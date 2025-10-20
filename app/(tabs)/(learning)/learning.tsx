import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { FileText, Video, ClipboardList, Award } from 'lucide-react-native';
import { Stack } from 'expo-router';
import PolicyTab from './tabs/policy';
import LearningTab from './tabs/learning-video';
import QuizTab from './tabs/quiz';
import CertificationTab from './tabs/certification';

type Tab = 'policy' | 'learning' | 'quiz' | 'certification';

export default function LearningScreen() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('policy');

  const tabs = [
    { id: 'policy' as const, label: 'Policy', icon: FileText },
    { id: 'learning' as const, label: 'Learning', icon: Video },
    { id: 'quiz' as const, label: 'Quiz', icon: ClipboardList },
    { id: 'certification' as const, label: 'Certification', icon: Award },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: 'Learning & Ethics' }} />
      
      <View style={[styles.tabBar, { borderBottomColor: theme.colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tab,
                  isActive && { borderBottomColor: theme.colors.primary, borderBottomWidth: 2 },
                ]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Icon
                  size={20}
                  color={isActive ? theme.colors.primary : theme.colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.tabText,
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
        {activeTab === 'policy' && <PolicyTab />}
        {activeTab === 'learning' && <LearningTab />}
        {activeTab === 'quiz' && <QuizTab />}
        {activeTab === 'certification' && <CertificationTab />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    borderBottomWidth: 1,
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginRight: spacing.xs,
  },
  tabText: {
    fontSize: fontSize.sm,
  },
  content: {
    flex: 1,
  },
});
