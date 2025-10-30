import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FileText, ShieldAlert, ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';

export default function ReportStartScreen() {
  const { theme } = useTheme();
  const { setReportType } = useComplaint();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleComplaintReport = () => {
    console.log('Starting complaint report');
    setReportType('complaint');
    router.push('/(tabs)/(report)/type');
  };

  const handleSafetyReport = () => {
    console.log('Starting safety report');
    setReportType('safety');
    router.push('/(tabs)/(report)/type');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.colors.foreground }]}>
            Select Report Type
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
            Choose the type of report you&apos;d like to submit
          </Text>

          <View style={styles.reportTypes}>
            <Pressable
              style={({ pressed }) => [
                styles.reportTypeCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              onPress={handleComplaintReport}
              testID="complaint-report-button"
            >
              <View style={[styles.reportTypeIcon, { backgroundColor: '#1e3a8a' + '20' }]}>
                <FileText size={32} color="#1e3a8a" strokeWidth={1.5} />
              </View>
              <View style={styles.reportTypeContent}>
                <Text style={[styles.reportTypeTitle, { color: theme.colors.foreground }]}>
                  Complaint Report
                </Text>
                <Text style={[styles.reportTypeDesc, { color: theme.colors.mutedForeground }]}>
                  Report harassment, misconduct, or ethical violations
                </Text>
              </View>
              <ChevronRight size={24} color={theme.colors.mutedForeground} />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.reportTypeCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              onPress={handleSafetyReport}
              testID="safety-report-button"
            >
              <View style={[styles.reportTypeIcon, { backgroundColor: '#dc2626' + '20' }]}>
                <ShieldAlert size={32} color="#dc2626" strokeWidth={1.5} />
              </View>
              <View style={styles.reportTypeContent}>
                <Text style={[styles.reportTypeTitle, { color: theme.colors.foreground }]}>
                  Safety Report
                </Text>
                <Text style={[styles.reportTypeDesc, { color: theme.colors.mutedForeground }]}>
                  Report safety hazards, violations, or workplace incidents
                </Text>
              </View>
              <ChevronRight size={24} color={theme.colors.mutedForeground} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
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
    paddingTop: spacing.xxl,
  },
  content: {
    gap: spacing.lg,
  },
  reportTypes: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  reportTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.md,
  },
  reportTypeIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportTypeContent: {
    flex: 1,
    gap: spacing.xs,
  },
  reportTypeTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  reportTypeDesc: {
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  subtitle: {
    fontSize: fontSize.base,
    color: '#6b7280',
    lineHeight: 24,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
});
