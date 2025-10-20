import React from 'react';
import { StyleSheet, View, Pressable, type ViewProps, type PressableProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, shadows, spacing } from '@/theme';

type CardElevation = 'none' | 'sm' | 'md' | 'lg' | 'xl';

type CardProps = ViewProps & {
  elevation?: CardElevation;
  children: React.ReactNode;
  onPress?: PressableProps['onPress'];
};

export function Card({ elevation = 'md', children, style, onPress, ...props }: CardProps) {
  const { theme } = useTheme();

  const elevationStyles = {
    none: {},
    sm: shadows.sm,
    md: shadows.md,
    lg: shadows.lg,
    xl: shadows.xl,
  };

  const cardStyle = [
    styles.card,
    {
      backgroundColor: theme.colors.card,
      borderColor: theme.colors.border,
      borderWidth: theme.isHighContrast ? 2 : 1,
    },
    elevationStyles[elevation],
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        {...props}
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyle,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      {...props}
      style={cardStyle}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
});
