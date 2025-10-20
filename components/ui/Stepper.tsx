import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, fontWeight, spacing } from '@/theme';

type Step = {
  id: string;
  label: string;
  description?: string;
};

type StepperProps = {
  steps: Step[];
  currentStep: number;
  orientation?: 'horizontal' | 'vertical';
};

export function Stepper({
  steps,
  currentStep,
  orientation = 'horizontal',
}: StepperProps) {
  const { theme } = useTheme();

  const getStepStatus = (index: number) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'active';
    return 'pending';
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return theme.colors.success;
      case 'active':
        return theme.colors.primary;
      case 'pending':
        return theme.colors.muted;
    }
  };

  if (orientation === 'vertical') {
    return (
      <View style={styles.verticalContainer}>
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const color = getStepColor(status);
          const isLast = index === steps.length - 1;

          return (
            <View key={step.id} style={styles.verticalStep}>
              <View style={styles.verticalIndicator}>
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor: color,
                      borderColor: theme.colors.border,
                      borderWidth: status === 'pending' ? 2 : 0,
                    },
                  ]}
                >
                  {status === 'completed' ? (
                    <Check size={16} color={theme.colors.background} />
                  ) : (
                    <Text
                      style={[
                        styles.stepNumber,
                        {
                          color:
                            status === 'pending'
                              ? theme.colors.mutedForeground
                              : theme.colors.background,
                        },
                      ]}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>
                {!isLast && (
                  <View
                    style={[
                      styles.verticalConnector,
                      {
                        backgroundColor:
                          status === 'completed'
                            ? theme.colors.success
                            : theme.colors.border,
                      },
                    ]}
                  />
                )}
              </View>
              <View style={styles.verticalContent}>
                <Text
                  style={[
                    styles.stepLabel,
                    {
                      color:
                        status === 'pending'
                          ? theme.colors.mutedForeground
                          : theme.colors.foreground,
                      fontWeight:
                        status === 'active' ? fontWeight.bold : fontWeight.medium,
                    },
                  ]}
                >
                  {step.label}
                </Text>
                {step.description && (
                  <Text
                    style={[
                      styles.stepDescription,
                      { color: theme.colors.mutedForeground },
                    ]}
                  >
                    {step.description}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <View style={styles.horizontalContainer}>
      {steps.map((step, index) => {
        const status = getStepStatus(index);
        const color = getStepColor(status);
        const isLast = index === steps.length - 1;

        return (
          <View key={step.id} style={styles.horizontalStep}>
            <View style={styles.horizontalIndicator}>
              <View
                style={[
                  styles.circle,
                  {
                    backgroundColor: color,
                    borderColor: theme.colors.border,
                    borderWidth: status === 'pending' ? 2 : 0,
                  },
                ]}
              >
                {status === 'completed' ? (
                  <Check size={16} color={theme.colors.background} />
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      {
                        color:
                          status === 'pending'
                            ? theme.colors.mutedForeground
                            : theme.colors.background,
                      },
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              {!isLast && (
                <View
                  style={[
                    styles.horizontalConnector,
                    {
                      backgroundColor:
                        status === 'completed'
                          ? theme.colors.success
                          : theme.colors.border,
                    },
                  ]}
                />
              )}
            </View>
            <Text
              style={[
                styles.stepLabelHorizontal,
                {
                  color:
                    status === 'pending'
                      ? theme.colors.mutedForeground
                      : theme.colors.foreground,
                  fontWeight:
                    status === 'active' ? fontWeight.bold : fontWeight.medium,
                },
              ]}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  horizontalStep: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  horizontalIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  horizontalConnector: {
    flex: 1,
    height: 2,
    marginHorizontal: spacing.xs,
  },
  verticalContainer: {
    gap: 0,
  },
  verticalStep: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  verticalIndicator: {
    alignItems: 'center',
  },
  verticalConnector: {
    width: 2,
    flex: 1,
    marginVertical: spacing.xs,
  },
  verticalContent: {
    flex: 1,
    paddingBottom: spacing.lg,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  stepLabel: {
    fontSize: fontSize.base,
  },
  stepLabelHorizontal: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
});
