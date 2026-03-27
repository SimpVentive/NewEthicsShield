import React from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, fontWeight, spacing } from '@/theme';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'error' | 'default';

type BadgeProps = ViewProps & {
  variant?: BadgeVariant;
  children: React.ReactNode;
};

export function Badge({ variant = 'default', children, style, ...props }: BadgeProps) {
  const { theme } = useTheme();

  const getVariantColors = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: theme.colors.primary,
          color: theme.colors.primaryForeground,
        };
      case 'secondary':
        return {
          backgroundColor: theme.colors.secondary,
          color: theme.colors.secondaryForeground,
        };
      case 'success':
        return {
          backgroundColor: theme.colors.success,
          color: theme.colors.successForeground,
        };
      case 'error':
        return {
          backgroundColor: theme.colors.error,
          color: theme.colors.errorForeground,
        };
      case 'default':
        return {
          backgroundColor: theme.colors.muted,
          color: theme.colors.mutedForeground,
        };
    }
  };

  const colors = getVariantColors();

  return (
    <View
      {...props}
      style={[
        styles.badge,
        {
          backgroundColor: colors.backgroundColor,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: colors.color,
            fontWeight: fontWeight.medium,
          },
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: spacing.xs / 2,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: fontSize.xs,
  },
});
