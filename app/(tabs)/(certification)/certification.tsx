import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { Award, Calendar, FileText } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';

export default function CertificationScreen() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  useEffect(() => {
        if (isLoading) return; // wait for Auth to initialize
    
        if (!isAuthenticated || !user || user.role == 'admin') {
          router.replace('/');
        }
  }, [isLoading, isAuthenticated, user]);
  const certificatesQuery = trpc.learning.getCertificates.useQuery(undefined, {
    enabled: !!user,
  });

  if (certificatesQuery.isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.mutedForeground }]}>
          Loading certificates...
        </Text>
      </View>
    );
  }

  if (certificatesQuery.isError) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Award size={64} color={theme.colors.mutedForeground} />
        <Text style={[styles.errorText, { color: theme.colors.destructive }]}>
          Error loading certificates
        </Text>
      </View>
    );
  }

  const certificates = certificatesQuery.data?.certificates || [];

  if (certificates.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.content}>
          <Award size={64} color={theme.colors.mutedForeground} />
          <Text style={[styles.title, { color: theme.colors.foreground }]}>
            {t.tabs.certification}
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
            No certificates yet. Complete the quiz to earn your first certificate!
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.scrollContainer, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.foreground }]}>
          {t.certification.myCertifications}
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.colors.mutedForeground }]}>
          {certificates.length} {certificates.length === 1 ? t.certification.certificateEarned : t.certification.certificatesEarned} 
        </Text>
      </View>

      <View style={styles.certificatesList}>
        {certificates.map((cert: any) => (
          <View
            key={cert.id}
            style={[
              styles.certificateCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={[styles.certificateIcon, { backgroundColor: theme.colors.primary + '20' }]}>
              <Award size={32} color={theme.colors.primary} />
            </View>
            
            <View style={styles.certificateContent}>
              <Text style={[styles.certificateTitle, { color: theme.colors.foreground }]}>
                {cert.title || 'POSH Compliance Certificate'}
              </Text>
              
              <View style={styles.certificateMeta}>
                <View style={styles.metaItem}>
                  <Calendar size={14} color={theme.colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: theme.colors.mutedForeground }]}>
                    {t.certification.earnedOn} {new Date(cert.issuedDate).toLocaleDateString()}
                  </Text>
                </View>
                
                <View style={styles.metaItem}>
                  <FileText size={14} color={theme.colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: theme.colors.mutedForeground }]}>
                    {t.certification.score}: {cert.score || 'N/A'}%
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={[styles.badge, { backgroundColor: '#22c55e20' }]}>
              <Text style={[styles.badgeText, { color: '#22c55e' }]}>
                ✓ {t.certification.verified}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  content: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.base,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.base,
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: fontSize.base,
  },
  header: {
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.base,
  },
  certificatesList: {
    gap: spacing.md,
  },
  certificateCard: {
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  certificateIcon: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  certificateContent: {
    flex: 1,
    gap: spacing.xs,
  },
  certificateTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.xs,
  },
  certificateMeta: {
    gap: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: fontSize.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.md,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold as any,
  },
});
