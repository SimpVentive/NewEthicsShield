import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius } from '@/theme';

type SkeletonProps = ViewProps & {
  width?: number | `${number}%` | 'auto';
  height?: number;
  variant?: 'text' | 'circular' | 'rectangular';
};

export function Skeleton({
  width = '100%' as const,
  height = 16,
  variant = 'rectangular',
  style,
  ...props
}: SkeletonProps) {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  const getVariantStyles = () => {
    switch (variant) {
      case 'text':
        return { borderRadius: borderRadius.sm };
      case 'circular':
        return { borderRadius: Math.max(Number(height), 0) / 2 };
      case 'rectangular':
        return { borderRadius: borderRadius.md };
    }
  };

  const animatedStyle = {
    opacity,
  };

  const staticStyle = {
    width,
    height,
    backgroundColor: theme.colors.muted,
  };

  return (
    <Animated.View
      {...props}
      style={[
        styles.skeleton,
        staticStyle,
        animatedStyle,
        getVariantStyles(),
        style,
      ]}
    />
  );
}

type SkeletonGroupProps = {
  count?: number;
  spacing?: number;
} & SkeletonProps;

export function SkeletonGroup({
  count = 3,
  spacing = 8,
  ...props
}: SkeletonGroupProps) {
  return (
    <View style={{ gap: spacing }}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} {...props} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
});
