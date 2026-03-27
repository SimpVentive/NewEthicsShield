import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Dialog,
  Input,
  Modal,
  Progress,
  SkeletonGroup,
  Stepper,
  Tabs,
  Toast,
  Tooltip,
} from '@/components/ui';
import { StickyFooterLayout } from '@/components/layout/StickyFooterLayout';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';

export default function ComponentsScreen() {
  const { theme, toggleHighContrast } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastConfig, setToastConfig] = useState({
    message: '',
    variant: 'info' as 'success' | 'error' | 'warning' | 'info',
  });
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(30);

  const showToast = (
    message: string,
    variant: 'success' | 'error' | 'warning' | 'info'
  ) => {
    setToastConfig({ message, variant });
    setToastVisible(true);
  };

  const steps = [
    { id: '1', label: 'Account', description: 'Create your account' },
    { id: '2', label: 'Profile', description: 'Set up your profile' },
    { id: '3', label: 'Complete', description: 'Finish setup' },
  ];

  const tabsData = [
    {
      id: 'overview',
      label: 'Overview',
      content: (
        <View>
          <Text style={{ color: theme.colors.foreground }}>
            This is a complete design system for EthicsShield with 11+
            production-ready components.
          </Text>
        </View>
      ),
    },
    {
      id: 'features',
      label: 'Features',
      content: (
        <View>
          <Text style={{ color: theme.colors.foreground }}>
            Variants, states, accessibility, keyboard navigation, and
            high-contrast mode.
          </Text>
        </View>
      ),
    },
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <StickyFooterLayout
          footer={
            <View style={styles.footerContent}>
              <Button
                variant="outline"
                size="md"
                fullWidth
                onPress={toggleHighContrast}
              >
                <Text>
                  {theme.isHighContrast
                    ? 'Standard Mode'
                    : 'High Contrast'}
                </Text>
              </Button>
            </View>
          }
        >
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                {
                  color: theme.colors.foreground,
                  fontWeight: fontWeight.bold,
                },
              ]}
            >
              Component Library
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: theme.colors.mutedForeground },
              ]}
            >
              Production-ready UI components
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Buttons
            </Text>
            <Card>
              <View style={styles.buttonGrid}>
                <Button variant="solid" size="sm">
                  <Text>Solid Small</Text>
                </Button>
                <Button variant="outline" size="md">
                  <Text>Outline Medium</Text>
                </Button>
                <Button variant="ghost" size="lg">
                  <Text>Ghost Large</Text>
                </Button>
                <Button variant="solid" disabled>
                  <Text>Disabled</Text>
                </Button>
                <Button variant="outline" loading>
                  <Text>Loading</Text>
                </Button>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Inputs
            </Text>
            <Card>
              <View style={styles.inputsContainer}>
                <Input
                  label="Email"
                  placeholder="Enter your email"
                  value={inputValue}
                  onChangeText={(text) => {
                    setInputValue(text);
                    if (text && !text.includes('@')) {
                      setInputError('Invalid email format');
                    } else {
                      setInputError('');
                    }
                  }}
                  error={inputError}
                  helperText="We'll never share your email"
                />
                <Input
                  label="Success Input"
                  placeholder="Valid input"
                  isValid
                  value="valid@email.com"
                />
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Cards
            </Text>
            <View style={styles.cardsGrid}>
              <Card elevation="none">
                <Text style={{ color: theme.colors.cardForeground }}>
                  No elevation
                </Text>
              </Card>
              <Card elevation="md">
                <Text style={{ color: theme.colors.cardForeground }}>
                  Medium elevation
                </Text>
              </Card>
              <Card elevation="xl">
                <Text style={{ color: theme.colors.cardForeground }}>
                  Extra large elevation
                </Text>
              </Card>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Modals & Dialogs
            </Text>
            <Card>
              <View style={styles.buttonGrid}>
                <Button onPress={() => setModalVisible(true)}>
                  <Text>Open Modal</Text>
                </Button>
                <Button
                  variant="outline"
                  onPress={() => setDialogVisible(true)}
                >
                  <Text>Open Dialog</Text>
                </Button>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Tabs
            </Text>
            <Card>
              <Tabs tabs={tabsData} defaultTab="overview" />
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Toasts
            </Text>
            <Card>
              <View style={styles.buttonGrid}>
                <Button
                  size="sm"
                  onPress={() => showToast('Success!', 'success')}
                >
                  <Text>Success</Text>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => showToast('Error occurred', 'error')}
                >
                  <Text>Error</Text>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => showToast('Warning message', 'warning')}
                >
                  <Text>Warning</Text>
                </Button>
                <Button
                  size="sm"
                  onPress={() => showToast('Information', 'info')}
                >
                  <Text>Info</Text>
                </Button>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Skeleton Loaders
            </Text>
            <Card>
              <SkeletonGroup count={3} height={20} spacing={12} />
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Tooltips
            </Text>
            <Card>
              <Tooltip content="This is a helpful tooltip">
                <Button variant="outline">
                  <Text>Press & Hold Me</Text>
                </Button>
              </Tooltip>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Badges
            </Text>
            <Card>
              <View style={styles.badgeContainer}>
                <Badge variant="primary">
                  <Text>Primary</Text>
                </Badge>
                <Badge variant="secondary">
                  <Text>Secondary</Text>
                </Badge>
                <Badge variant="success">
                  <Text>Success</Text>
                </Badge>
                <Badge variant="error">
                  <Text>Error</Text>
                </Badge>
                <Badge variant="default">
                  <Text>Default</Text>
                </Badge>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Progress Bars
            </Text>
            <Card>
              <View style={styles.progressContainer}>
                <Progress value={progress} showLabel variant="primary" />
                <Progress
                  value={65}
                  showLabel
                  variant="success"
                  size="lg"
                />
                <View style={styles.buttonGrid}>
                  <Button
                    size="sm"
                    variant="outline"
                    onPress={() => setProgress(Math.max(0, progress - 10))}
                  >
                    <Text>-10%</Text>
                  </Button>
                  <Button
                    size="sm"
                    onPress={() =>
                      setProgress(Math.min(100, progress + 10))
                    }
                  >
                    <Text>+10%</Text>
                  </Button>
                </View>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Stepper - Horizontal
            </Text>
            <Card>
              <View style={styles.stepperContainer}>
                <Stepper
                  steps={steps}
                  currentStep={currentStep}
                  orientation="horizontal"
                />
                <View style={styles.buttonGrid}>
                  <Button
                    variant="outline"
                    onPress={() => setCurrentStep(Math.max(0, currentStep - 1))}
                    disabled={currentStep === 0}
                  >
                    <Text>Previous</Text>
                  </Button>
                  <Button
                    onPress={() =>
                      setCurrentStep(
                        Math.min(steps.length - 1, currentStep + 1)
                      )
                    }
                    disabled={currentStep === steps.length - 1}
                  >
                    <Text>Next</Text>
                  </Button>
                </View>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Stepper - Vertical
            </Text>
            <Card>
              <Stepper
                steps={steps}
                currentStep={currentStep}
                orientation="vertical"
              />
            </Card>
          </View>
        </StickyFooterLayout>

        <Modal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          title="Example Modal"
          footer={
            <Button fullWidth onPress={() => setModalVisible(false)}>
              <Text>Close</Text>
            </Button>
          }
        >
          <Text style={{ color: theme.colors.cardForeground }}>
            This is a modal with a custom footer. You can add any content here.
          </Text>
        </Modal>

        <Dialog
          visible={dialogVisible}
          onClose={() => setDialogVisible(false)}
          onConfirm={() => {
            console.log('Confirmed!');
            showToast('Action confirmed!', 'success');
          }}
          title="Confirm Action"
          description="Are you sure you want to proceed with this action? This cannot be undone."
          confirmText="Yes, proceed"
          cancelText="Cancel"
        />

        <Toast
          visible={toastVisible}
          message={toastConfig.message}
          variant={toastConfig.variant}
          onHide={() => setToastVisible(false)}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize['2xl'],
  },
  subtitle: {
    fontSize: fontSize.base,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  inputsContainer: {
    gap: spacing.lg,
  },
  cardsGrid: {
    gap: spacing.md,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  progressContainer: {
    gap: spacing.lg,
  },
  stepperContainer: {
    gap: spacing.xl,
  },
  footerContent: {
    flexDirection: 'row',
    gap: spacing.md,
  },
});
