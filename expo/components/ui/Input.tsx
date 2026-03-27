import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, fontWeight, spacing } from '@/theme';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  helperText?: string;
  isValid?: boolean;
  fullWidth?: boolean;
};

export function Input({
  label,
  error,
  helperText,
  isValid,
  fullWidth = true,
  style,
  ...props
}: InputProps) {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(error);

  const getBorderColor = () => {
    if (hasError) return theme.colors.error;
    if (isValid) return theme.colors.success;
    if (isFocused) return theme.colors.ring;
    return theme.colors.input;
  };

  const getBorderWidth = () => {
    if (theme.isHighContrast) return 2;
    return isFocused ? 2 : 1;
  };

  return (
    <View style={[styles.container, fullWidth && styles.fullWidth]}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: theme.colors.foreground,
              fontWeight: fontWeight.medium,
            },
          ]}
        >
          {label}
        </Text>
      )}
      <TextInput
        {...props}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.background,
            borderColor: getBorderColor(),
            borderWidth: getBorderWidth(),
            color: theme.colors.foreground,
          },
          style,
        ]}
        onFocus={(e) => {
          setIsFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          props.onBlur?.(e);
        }}
        placeholderTextColor={theme.colors.mutedForeground}
        accessibilityLabel={label}
        accessibilityState={{
          disabled: props.editable === false,
        }}
        accessibilityHint={error || helperText}
      />
      {(error || helperText) && (
        <Text
          style={[
            styles.helperText,
            {
              color: hasError ? theme.colors.error : theme.colors.mutedForeground,
            },
          ]}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontSize: fontSize.sm,
  },
  input: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    fontSize: fontSize.base,
    minHeight: 48,
  },
  helperText: {
    fontSize: fontSize.xs,
  },
});
