import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';

type Tab = {
  id: string;
  label: string;
  content: React.ReactNode;
};

type TabsProps = {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
};

export function Tabs({ tabs, defaultTab, onChange }: TabsProps) {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  const activeTabContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.tabList,
          {
            borderBottomColor: theme.colors.border,
            borderBottomWidth: theme.isHighContrast ? 2 : 1,
          },
        ]}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabChange(tab.id)}
              style={({ pressed }) => [
                styles.tab,
                isActive && {
                  borderBottomWidth: 2,
                  borderBottomColor: theme.colors.primary,
                },
                pressed && styles.tabPressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: isActive
                      ? theme.colors.primary
                      : theme.colors.mutedForeground,
                    fontWeight: isActive ? fontWeight.semibold : fontWeight.normal,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.content}>{activeTabContent}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  tabList: {
    flexDirection: 'row',
  },
  tab: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: -1,
  },
  tabPressed: {
    opacity: 0.7,
  },
  tabText: {
    fontSize: fontSize.base,
  },
  content: {
    paddingVertical: spacing.lg,
  },
});
