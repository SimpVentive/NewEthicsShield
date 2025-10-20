import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

type StickyFooterLayoutProps = {
  children: React.ReactNode;
  footer: React.ReactNode;
  scrollEnabled?: boolean;
};

export function StickyFooterLayout({
  children,
  footer,
  scrollEnabled = true,
}: StickyFooterLayoutProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        scrollEnabled={scrollEnabled}
      >
        {children}
      </ScrollView>
      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
            borderTopWidth: theme.isHighContrast ? 2 : 1,
          },
        ]}
      >
        {footer}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  footer: {
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
});
