import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FileText, FileCheck, Users, Paperclip, CheckCircle } from 'lucide-react-native';
import { fontSize, fontWeight, spacing } from '@/theme';
import { useTheme } from '@/contexts/ThemeContext';

export interface BreadcrumbStep {
  id: string;
  label: string;
  icon: 'file' | 'details' | 'users' | 'paperclip' | 'check';
}

interface BreadcrumbsProps {
  steps: BreadcrumbStep[];
  currentStep: number;
}

export function Breadcrumbs({ steps, currentStep }: BreadcrumbsProps) {
  const { theme } = useTheme();

  const getIcon = (iconName: string, isActive: boolean, isCompleted: boolean) => {
    const color = isCompleted ? '#10b981' : isActive ? '#1e3a8a' : '#9ca3af';
    const size = 16;

    switch (iconName) {
      case 'file':
        return <FileText size={size} color={color} />;
      case 'details':
        return <FileCheck size={size} color={color} />;
      case 'users':
        return <Users size={size} color={color} />;
      case 'paperclip':
        return <Paperclip size={size} color={color} />;
      case 'check':
        return <CheckCircle size={size} color={color} />;
      default:
        return <FileText size={size} color={color} />;
    }
  };

  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const isActive = index === currentStep;
        const isCompleted = index < currentStep;

        return (
          <View key={step.id} style={styles.stepContainer}>
            <View style={styles.step}>
              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: isCompleted
                      ? '#10b981'
                      : isActive
                      ? '#1e3a8a'
                      : theme.colors.muted,
                    borderColor: isCompleted
                      ? '#10b981'
                      : isActive
                      ? '#1e3a8a'
                      : theme.colors.border,
                  },
                ]}
              >
                {getIcon(step.icon, isActive, isCompleted)}
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: isCompleted || isActive ? theme.colors.foreground : theme.colors.mutedForeground,
                    fontWeight: isActive ? fontWeight.semibold : fontWeight.normal,
                  } as any,
                ]}
              >
                {step.label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.connector,
                  {
                    backgroundColor: isCompleted ? '#10b981' : theme.colors.border,
                  },
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  stepContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  step: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  connector: {
    flex: 1,
    height: 2,
    marginHorizontal: spacing.xs,
  },
});
