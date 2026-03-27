import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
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
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 375;
  const isMediumScreen = windowWidth >= 375 && windowWidth < 600;

  const getIcon = (iconName: string, isActive: boolean, isCompleted: boolean) => {
    const color = isCompleted ? '#10b981' : isActive ? '#1e3a8a' : '#9ca3af';
    const size = isSmallScreen ? 14 : 16;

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
        const showLabel = !isSmallScreen || isActive;

        return (
          <View key={step.id} style={styles.stepContainer}>
            <View style={[styles.step, isMediumScreen && styles.stepCompact]}>
              <View
                style={[
                  styles.iconContainer,
                  isSmallScreen && styles.iconContainerSmall,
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
              {showLabel && (
                <Text
                  style={[
                    styles.label,
                    isSmallScreen && styles.labelSmall,
                    {
                      color: isCompleted || isActive ? theme.colors.foreground : theme.colors.mutedForeground,
                      fontWeight: isActive ? fontWeight.semibold : fontWeight.normal,
                    } as any,
                  ]}
                  numberOfLines={isMediumScreen ? 1 : 2}
                >
                  {step.label}
                </Text>
              )}
            </View>
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.connector,
                  isSmallScreen && styles.connectorSmall,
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
    minHeight: 44,
    justifyContent: 'center',
  },
  stepCompact: {
    gap: 4,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  label: {
    fontSize: fontSize.xs,
    textAlign: 'center',
    maxWidth: 80,
  },
  labelSmall: {
    fontSize: 9,
    maxWidth: 60,
  },
  connector: {
    flex: 1,
    height: 2,
    marginHorizontal: spacing.xs,
  },
  connectorSmall: {
    marginHorizontal: 4,
  },
});
