import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, shadows, spacing } from '@/theme';

type TooltipProps = {
  content: string;
  children: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
};

export function Tooltip({ content, children, placement = 'top' }: TooltipProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = useState(false);

  const placementStyles = {
    top: {
      bottom: '100%',
      left: '50%',
      transform: [{ translateX: -50 }],
      marginBottom: spacing.xs,
    },
    bottom: {
      top: '100%',
      left: '50%',
      transform: [{ translateX: -50 }],
      marginTop: spacing.xs,
    },
    left: {
      right: '100%',
      top: '50%',
      transform: [{ translateY: -50 }],
      marginRight: spacing.xs,
    },
    right: {
      left: '100%',
      top: '50%',
      transform: [{ translateY: -50 }],
      marginLeft: spacing.xs,
    },
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPressIn={() => setVisible(true)}
        onPressOut={() => setVisible(false)}
        accessibilityLabel={content}
        accessibilityHint="Press and hold to see tooltip"
      >
        {children}
      </Pressable>
      {visible && (
        <View
          style={[
            styles.tooltip,
            {
              backgroundColor: theme.colors.foreground,
            },
            placementStyles[placement] as any,
            shadows.md,
          ]}
        >
          <Text
            style={[
              styles.text,
              {
                color: theme.colors.background,
              },
            ]}
          >
            {content}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  tooltip: {
    position: 'absolute',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    maxWidth: 200,
    zIndex: 1000,
  },
  text: {
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
});
