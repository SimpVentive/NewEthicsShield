import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { Award } from 'lucide-react-native';

export default function CertificationScreen() {
  const { theme } = useTheme();
  const { t } = useLanguage();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Award size={64} color={theme.colors.mutedForeground} />
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          {t.tabs.certification}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          Coming soon
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  subtitle: {
    fontSize: fontSize.base,
  },
});
