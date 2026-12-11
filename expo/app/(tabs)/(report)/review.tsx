import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { useAuth } from '@/hooks/auth-store';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { baseUrl, trpc } from '@/lib/trpc';

export default function ReviewSubmitScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { formData, resetForm } = useComplaint();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const utils = trpc.useUtils();

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const createComplaintMutation = trpc.complaints.create.useMutation({
    onSuccess: (data) => {
      console.log('Report created successfully:', data);
      setIsSubmitting(false);
      // Refresh the dashboard list so the new complaint shows up straight away
      utils.complaints.list.invalidate();
      resetForm();
      /*router.push({
        pathname: '/success' as any,
        params: { complaintId: data.complaintId },
      });*/
      router.replace({
        pathname: '/success',
        params: { complaintId: data.complaintId },
      });
    },
    onError: (error) => {
      console.error('Failed to create report:', error);
      setIsSubmitting(false);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    },
  });
  async function uploadEvidence(file: any) {
    console.log("Uploading file:", file);

    // 1. Get presigned URL
    const res = await fetch(`${baseUrl}/api/s3-presign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
      }),
    });

    const { uploadUrl, fileUrl } = await res.json();

    if (Platform.OS === "web") {
      // ✅ Use the actual File object from file.file
      const blob = file.file ?? file; 

      /*await fetch(uploadUrl, {
        method: "PUT",
        //headers: { "Content-Type": file.type || "application/octet-stream" },
        body: blob,
      });*/
      const resUpload = await fetch(uploadUrl, {
        method: "PUT",
        body: blob,
      });

      /*if (!resUpload.ok) {
        const text = await resUpload.text();
        console.error("S3 FULL ERROR:", text);
      }*/
    } else {
      // ✅ Native (ImagePicker): fetch uri → blob
      const response = await fetch(file.uri);
      const blob = await response.blob();

      await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: blob,
      });
    }

    return fileUrl;
  }
  const handleSubmit = async () => {
    // Safety net: the Evidence step blocks this too, but review can be reached directly
    if (formData.reportType === 'complaint' && formData.files.length === 0 && !formData.noEvidenceVerbal) {
      Alert.alert('Evidence required', 'Please attach at least one file on the Evidence step. If the incident was verbal harassment, tick "No files: this is verbal harassment" there.');
      return;
    }
    console.log('=== STARTING COMPLAINT SUBMISSION ===');
    console.log('Form Data:', JSON.stringify(formData, null, 2));
    console.log('User:', user);
    setIsSubmitting(true);
    
    try {
      const evidenceUrls = [];
      for (const file of formData.files) {
        const url = await uploadEvidence(file);
        evidenceUrls.push({ name: file.name, url, type: file.type, size: file.size });
      }

      if (formData.reportType === 'safety') {
        createComplaintMutation.mutate({
          userId: user?.id || undefined,
          reportType: 'safety',
          categoryId: formData.safetyCategories.map(c => c.id).join(','),
          categoryName: formData.safetyCategories.map(c => c.name).join(', '),
          subCategoryId: '',
          title: formData.title,
          description: formData.description,
          location: formData.location || '',
          date: formData.date || new Date().toISOString().split('T')[0],
          time: formData.time || '',
          severity: formData.severity || 'low',
          personInvolved: formData.personInvolved || '',
          isAnonymous: true,
          userName: '',
          people: formData.people.map(p => ({
            name: p.name,
            role: p.designation || 'Not specified',
            department: p.department || '',
            location: p.location || '',
            employeeId: p.employeeId || '',
          })),
          evidence: evidenceUrls,
        });
      } else {
        createComplaintMutation.mutate({
          userId: user?.id || undefined,
          reportType: 'complaint',
          categoryId: formData.categoryId || 'unknown',
          categoryName: formData.categoryName || 'Unknown',
          subCategoryId: formData.subCategoryId || 'unknown',
          title: formData.title,
          description: formData.description,
          location: formData.location || '',
          date: formData.date || new Date().toISOString().split('T')[0],
          time: '',
          severity: null,
          personInvolved: '',
          isAnonymous: formData.isAnonymous,
          userName: formData.userName || '',
          people: formData.people.map(p => ({
            name: p.name,
            role: p.designation || 'Not specified',
            department: p.department || '',
            location: p.location || '',
            employeeId: p.employeeId || '',
          })),
          evidence: evidenceUrls,
        });
      }
    } catch (error) {
      console.error('Error during submission:', error);
      setIsSubmitting(false);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not specified';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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
          {t.report.reviewAndSubmit}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
           {t.report.reviewAndSubmitDesc1} {formData.reportType === 'safety' ? t.report.safetyReport : t.report.complaint} {t.report.reviewAndSubmitDesc2}
        </Text>

        <View style={styles.reviewSections}>
          {formData.reportType === 'complaint' && (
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
                {t.report.submissionType}
              </Text>
              <View style={styles.anonymousStatus}>
                {formData.isAnonymous ? (
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor: '#10b981' + '20',
                        borderColor: '#10b981',
                      },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: '#10b981' }]}>
                      {t.report.submissionTypeAnonymous}
                    </Text>
                  </View>
                ) : (
                  <View>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: '#f59e0b' + '20',
                          borderColor: '#f59e0b',
                        },
                      ]}
                    >
                      <Text style={[styles.badgeText, { color: '#f59e0b' }]}>
                        {t.report.postingWithYourName}
                      </Text>
                    </View>
                    <Text style={[styles.sectionValue, { color: theme.colors.foreground, marginTop: spacing.xs }]}>
                      {user?.user_type === 'employee' ? t.report.employeeName : t.report.yourName}: {formData.userName}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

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
              {formData.reportType === 'safety' ? t.report.safetyReport  : t.report.complaintType}
            </Text>
            {formData.reportType === 'safety' ? (
              <View style={styles.categoriesList}>
                {formData.safetyCategories.map((cat) => (
                  <View key={cat.id} style={[styles.categoryBadge, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}>
                    <Text style={[styles.categoryBadgeText, { color: theme.colors.primary }]}>{cat.name}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
                {formData.categoryName || 'Not specified'} → {formData.subCategoryName || 'Not specified'}
              </Text>
            )}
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
              {t.report.details}
            </Text>
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  {t.report.title}:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  {formData.title || 'Not specified'}
                </Text>
              </View>
              {formData.description && (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                    {t.report.description}:
                  </Text>
                  <Text style={[styles.detailValue, { color: theme.colors.foreground }]} numberOfLines={3}>
                    {formData.description}
                  </Text>
                </View>
              )}
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  {t.report.location}:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  {formData.location || 'Not specified'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                  {t.report.date}:
                </Text>
                <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                  {formatDate(formData.date)}
                </Text>
              </View>
              {formData.reportType === 'safety' && (
                <>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                      {t.report.time}:
                    </Text>
                    <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                      {formData.time || 'Not specified'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                      {t.report.severity}:
                    </Text>
                    <View style={[
                      styles.severityBadge,
                      {
                        backgroundColor: formData.severity === 'high' ? '#ef4444' + '20' : formData.severity === 'medium' ? '#f59e0b' + '20' : '#22c55e' + '20',
                        borderColor: formData.severity === 'high' ? '#ef4444' : formData.severity === 'medium' ? '#f59e0b' : '#22c55e',
                      },
                    ]}>
                      <Text style={[styles.severityBadgeText, {
                        color: formData.severity === 'high' ? '#ef4444' : formData.severity === 'medium' ? '#f59e0b' : '#22c55e',
                      }]}>
                        {formData.severity?.toUpperCase() || 'NOT SET'}
                      </Text>
                    </View>
                  </View>
                  {formData.personInvolved && (
                    <View style={styles.detailRow}>
                      <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>
                        {t.report.peopleInvolved}:
                      </Text>
                      <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                        {formData.personInvolved}
                      </Text>
                    </View>
                  )}
                </>
              )}
            </View>
          </View>

          {(formData.reportType === 'complaint' || formData.reportType === 'safety') && (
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
                {t.report.peopleInvolved}
              </Text>
              {formData.people.length > 0 ? (
                <View style={styles.peopleList}>
                  {formData.people.map((person, index) => (
                    <View key={person.id} style={styles.personItem}>
                      <Text style={[styles.sectionValue, { color: theme.colors.foreground, fontWeight: fontWeight.semibold as any }]}>
                        {index + 1}. {person.name}
                      </Text>
                      {person.employeeId && (
                        <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground, fontSize: fontSize.sm }]}>
                          • {person.employeeId}
                        </Text>
                      )}
                      {person.designation && (
                        <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground, fontSize: fontSize.sm }]}>
                          • {person.designation}
                        </Text>
                      )}
                      {person.department && (
                        <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground, fontSize: fontSize.sm }]}>
                          • {person.department}
                        </Text>
                      )}
                      <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground, fontSize: fontSize.sm }]}>
                        • {person.location}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
                  No people listed
                </Text>
              )}
            </View>
          )}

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
              {t.report.evidence}
            </Text>
            <Text style={[styles.sectionValue, { color: theme.colors.mutedForeground }]}>
              {formData.files.length > 0 ? `${formData.files.length} file(s) attached` : 'No files attached'}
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
            {t.report.reviewDisclaimer}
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
          <Text style={styles.buttonText}>{isSubmitting ? 'Submitting...' : t.actions.submit}</Text>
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
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: fontSize.sm,
    minWidth: 70,
  },
  detailValue: {
    fontSize: fontSize.sm,
    flex: 1,
  },
  peopleList: {
    gap: spacing.sm,
  },
  personItem: {
    gap: 2,
  },
  categoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  categoryBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold as any,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  severityBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold as any,
  },
  anonymousStatus: {
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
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