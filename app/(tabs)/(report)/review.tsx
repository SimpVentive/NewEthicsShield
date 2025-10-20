import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';

export default function ReviewSubmitScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const createComplaintMutation = trpc.complaints.create.useMutation({
    onSuccess: (data) => {
      console.log('Complaint created successfully:', data);
      setIsSubmitting(false);
      router.push({
        pathname: '/success',
        params: { complaintId: data.complaintId },
      });
    },
    onError: (error) => {
      console.error('Failed to create complaint:', error);
      setIsSubmitting(false);
      Alert.alert('Error', 'Failed to submit complaint. Please try again.');
    },
  });

  const handleSubmit = () => {
    console.log('Submitting complaint...');
    setIsSubmitting(true);
    
    createComplaintMutation.mutate({
      categoryId: 'harassment',
      subCategoryId: 'verbal',
      title: 'Workplace harassment incident',
      description: 'Details about the incident...',
      location: 'Office - 3rd Floor',
      date: '2025-10-18',
      people: [
        { name: 'Person 1', role: 'Perpetrator' },
        { name: 'Person 2', role: 'Witness' },
      ],
      evidence: [
        { name: 'document.pdf', size: '1.2MB', url: 'https://example.com/doc.pdf' },
      ],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Breadcrumbs steps={breadcrumbSteps} currentStep={4} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          Review & Submit
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          Please review your complaint before submitting
        </Text>

        <View style={styles.reviewSections}>
          <View
            style={[
              styles.section,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Complaint Type
            </Text>
            <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
              Harassment/Discrimination → Verbal/Written Harassment
            </Text>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Details
            </Text>
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  Title:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  Workplace harassment incident
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  Location:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  Office - 3rd Floor
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  Date:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  2025-10-18
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              People Involved
            </Text>
            <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
              2 people listed
            </Text>
          </View>

          <View
            style={[
              styles.section,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.colors.foreground }]}>
              Evidence
            </Text>
            <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
              3 files attached
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.disclaimer,
            {
              backgroundColor: '#10b981' + '10',
              borderColor: '#10b981',
            },
          ]}
        >
          <CheckCircle size={20} color="#10b981" />
          <Text style={[styles.disclaimerText, { color: '#10b981' }]}>
            Your report will be handled confidentially and investigated promptly.
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}
      >
        <Button
          variant="solid"
          size="lg"
          fullWidth
          onPress={handleSubmit}
          disabled={isSubmitting}
          testID="submit-button"
        >
          <Text style={styles.buttonText}>{t.actions.submit}</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.base,
    marginBottom: spacing.lg,
  },
  reviewSections: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  section: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  sectionValue: {
    fontSize: fontSize.base,
    lineHeight: 22,
  },
  detailsList: {
    gap: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  detailLabel: {
    fontSize: fontSize.sm,
    minWidth: 70,
  },
  detailValue: {
    fontSize: fontSize.sm,
    flex: 1,
  },
  disclaimer: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  disclaimerText: {
    fontSize: fontSize.sm,
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
});
