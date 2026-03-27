import React from 'react';
import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, fontWeight, spacing } from '@/theme';

type ProgressProps = ViewProps & {
  value: number;
  max?: number;
  showLabel?: boolean;
  variant?: 'primary' | 'secondary' | 'success' | 'error';
  size?: 'sm' | 'md' | 'lg';
};

export function Progress({
  value,
  max = 100,
  showLabel = false,
  variant = 'primary',
  size = 'md',
  style,
  ...props
}: ProgressProps) {
  const { theme } = useTheme();

  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeStyles = {
    sm: { height: 4 },
    md: { height: 8 },
    lg: { height: 12 },
  };

  const getVariantColor = () => {
    switch (variant) {
      case 'primary':
        return theme.colors.primary;
      case 'secondary':
        return theme.colors.secondary;
      case 'success':
        return theme.colors.success;
      case 'error':
        return theme.colors.error;
    }
  };

  return (
    <View style={[styles.container, style]} {...props}>
      <View
        style={[
          styles.track,
          sizeStyles[size],
          {
            backgroundColor: theme.colors.muted,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: getVariantColor(),
            },
          ]}
          accessibilityLabel={`Progress: ${percentage.toFixed(0)}%`}
        />
      </View>
      {showLabel && (
        <Text
          style={[
            styles.label,
            {
              color: theme.colors.foreground,
              fontWeight: fontWeight.medium,
            },
          ]}
        >
          {percentage.toFixed(0)}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.xs,
  },
  track: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  label: {
    fontSize: fontSize.sm,
    textAlign: 'right',
  },
});
