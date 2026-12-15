import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share, Platform, Image } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { Award, Download, Share2, Calendar, CheckCircle, Lock, AlertTriangle } from 'lucide-react-native';
// @ts-ignore - used for lint suppression
import { trpc } from '@/lib/trpc';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useAuth } from '@/hooks/auth-store';

interface Certificate {
  id: string;
  title: string;
  issuedDate: string;
  score: number;
  downloadUrl?: string;
}

interface CertificationTabProps {
  trainingType: string;
}

export default function CertificationTab({ trainingType }: CertificationTabProps) {
  const { theme } = useTheme();
  const { isAuthenticated, user: authUser } = useAuth();
  const [user, setUser] = React.useState<string | null>(null);
  const certificatesQuery = trpc.learning.getCertificates.useQuery({ trainingType });
  const certificates: Certificate[] = certificatesQuery.data?.certificates || [];
  const certSettingsQuery = trpc.learning.admin.getCertificateSettings.useQuery();
  const certSettings = certSettingsQuery.data ?? { includeLogo: false, logoUrl: '', includeWpLogo: false, logoWpUrl: '', includeComLogo: false, logoComUrl: '', companyName: 'ETHICSSHIELD', signatoryName: 'Venkat', signatoryTitle: 'CHRO, ACME Enterprises' };

  const progressQuery = trpc.learning.getPolicyProgress.useQuery(undefined, {
    enabled: isAuthenticated && !!authUser && authUser.role !== 'admin',
    retry: 1,
  });

  const policyProgress = progressQuery.data?.policies ?? [];
  const allPoliciesPassed = progressQuery.data?.allPoliciesPassed ?? false;
  const completedCount = progressQuery.data?.completedCount ?? 0;
  const totalPolicies = progressQuery.data?.totalPolicies ?? 5;

  useEffect(() => {
    const fetchUser = async () => {
      const stored = await AsyncStorage.getItem("user"); 
      console.log("[CertificationTab] Fetched user from storage:", stored ? JSON.parse(stored) : "None");
      setUser(stored);
    };
    void fetchUser();
  }, []);

  const viewShotRefs = useRef<{ [key: string]: React.RefObject<any> }>({});

  /* const handleShare = async (cert: Certificate) => {
    try {
      await Share.share({
        message: `I've earned the ${cert.title} certification from EthicsShield!`,
        title: 'My Certification',
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  }; */

  const handleShare = async (cert: Certificate) => {
    try {
      // WEB
      if (Platform.OS === "web") {
        const html2canvas = (await import("html2canvas")).default;

        const element = document.getElementById(`cert-${cert.id}`);

        if (!element) {
          Alert.alert("Error", "Certificate element not found");
          return;
        }

        const canvas = await html2canvas(element, {
          scale: 3,
          useCORS: true,
        });

        const dataUrl = canvas.toDataURL("image/png");

        // Web Share API with image support
        const response = await fetch(dataUrl);
        const blob = await response.blob();

        const file = new File(
          [blob],
          `certificate-${cert.id}.png`,
          { type: "image/png" }
        );

        if (
          navigator.share &&
          navigator.canShare &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({
            title: "My Certification",
            text: `I've earned the ${cert.title} certification from EthicsShield!`,
            files: [file],
          });
        } else {
          // fallback download
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = `certificate-${cert.id}.png`;
          a.click();
        }

        return;
      }

      // MOBILE
      const ref = viewShotRefs.current[cert.id];

      if (!ref?.current) {
        Alert.alert("Error", "Certificate reference not found");
        return;
      }

      // capture certificate image
      const uri = await ref.current.capture();

      const canShare = await Sharing.isAvailableAsync();

      if (!canShare) {
        Alert.alert("Error", "Sharing is not available on this device");
        return;
      }

      // share image directly
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: `I've earned the ${cert.title} certification!`,
        UTI: "public.png",
      });

    } catch (error) {
      console.error("Share error:", error);
      Alert.alert("Error", "Failed to share certificate");
    }
  };

  const handleDownloadCertificate = async (certId: string) => {
    try {
      if (Platform.OS === "web") {
        const html2canvas = (await import("html2canvas")).default;
        const element = document.getElementById(`cert-${certId}`);
        if (!element) {
          console.error("DOM element not found for", certId);
          Alert.alert('Error', 'Certificate element not found');
          return;
        }
        const canvas = await html2canvas(element, { scale: 3, useCORS: true });
        const dataUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `certificate-${certId}.png`;
        a.click();
        Alert.alert('Success', 'Certificate downloaded successfully');
        return;
      }

      const ref = viewShotRefs.current[certId];
      if (!ref?.current) {
        Alert.alert('Error', 'Certificate reference not found');
        return;
      }
      const uri = await ref.current.capture();
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert('Error', 'Sharing is not available on this device');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Save or Share Your Certificate',
        UTI: 'public.png'
      });
      Alert.alert('Success', 'Certificate ready to save or share!');
    } catch (err) {
      console.error("Certificate download error:", err);
      Alert.alert('Error', 'Failed to process certificate. Please try again.');
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <Award size={32} color={theme.colors.primary} />
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.colors.foreground }]}>
            My Certifications
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
            Complete all policies with 80%+ to earn your certificate
          </Text>
        </View>
      </View>

      {isAuthenticated && authUser && authUser.role !== 'admin' && (
        <View style={[styles.progressCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.progressTitle, { color: theme.colors.foreground }]}>
            Policy Completion Progress
          </Text>
          <Text style={[styles.progressSubtitle, { color: theme.colors.mutedForeground }]}>
            {completedCount} of {totalPolicies} policies passed with 80%+
          </Text>

          <View style={styles.policyChecklist}>
            {policyProgress.map((policy) => {
              const isPassed = policy.passed && policy.score >= 80;
              return (
                <View key={policy.policyId} style={styles.policyCheckItem}>
                  {isPassed ? (
                    <CheckCircle size={18} color="#10b981" />
                  ) : policy.unlocked ? (
                    <AlertTriangle size={18} color="#f59e0b" />
                  ) : (
                    <Lock size={18} color={theme.colors.mutedForeground} />
                  )}
                  <Text style={[
                    styles.policyCheckText,
                    { color: isPassed ? '#10b981' : theme.colors.foreground },
                  ]}>
                    {policy.label}
                  </Text>
                  {isPassed && (
                    <View style={[styles.policyScoreBadge, { backgroundColor: '#10b981' + '20' }]}>
                      <Text style={[styles.policyScoreText, { color: '#10b981' }]}>
                        {policy.score}%
                      </Text>
                    </View>
                  )}
                  {!isPassed && policy.passed && policy.score > 0 && (
                    <View style={[styles.policyScoreBadge, { backgroundColor: '#f59e0b' + '20' }]}>
                      <Text style={[styles.policyScoreText, { color: '#f59e0b' }]}>
                        {policy.score}% (needs 80%)
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {!allPoliciesPassed && (
            <View style={[styles.infoBox, { backgroundColor: theme.colors.muted }]}>
              <AlertTriangle size={16} color="#f59e0b" />
              <Text style={[styles.infoBoxText, { color: theme.colors.mutedForeground }]}>
                Complete all {totalPolicies} policies in sequence with a minimum score of 80% each to receive your certificate.
              </Text>
            </View>
          )}

          {allPoliciesPassed && certificates.length === 0 && (
            <View style={[styles.infoBox, { backgroundColor: '#10b981' + '12' }]}>
              <CheckCircle size={16} color="#10b981" />
              <Text style={[styles.infoBoxText, { color: '#10b981' }]}>
                All policies completed! Your certificates are shown below.
              </Text>
            </View>
          )}
        </View>
      )}

      {certificates.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Award size={64} color={theme.colors.mutedForeground} style={{ opacity: 0.3 }} />
          <Text style={[styles.emptyTitle, { color: theme.colors.foreground }]}>
            No Certifications Yet
          </Text>
          <Text style={[styles.emptyText, { color: theme.colors.mutedForeground }]}>
            Complete all policies in sequence with a score of 80% or higher on each to earn your certification.
          </Text>
          <View style={[styles.requirements, { backgroundColor: theme.colors.muted }]}>
            <Text style={[styles.requirementsTitle, { color: theme.colors.foreground }]}>
              To Earn Your Certificate:
            </Text>
            <View style={styles.requirementsList}>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Read each policy document
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Watch the training video for each policy
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Pass each policy quiz with 80% or higher
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Complete all {totalPolicies} policies in sequence
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.certificatesList}>
          {certificates.map((cert) => {
            if (!viewShotRefs.current[cert.id]) {
              viewShotRefs.current[cert.id] = React.createRef();
            }

            return (
              <View key={cert.id}>
                <View style={[styles.certificateCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
                  <View style={[styles.certBadge, { backgroundColor: theme.colors.primary + '20' }]}>
                    <Award size={32} color={theme.colors.primary} />
                  </View>

                  <View style={styles.certContent}>
                    <Text style={[styles.certTitle, { color: theme.colors.foreground }]}>
                      {cert.title}
                    </Text>
                    
                    <View style={styles.certDetails}>
                      <View style={styles.certDetail}>
                        <Calendar size={14} color={theme.colors.mutedForeground} />
                        <Text style={[styles.certDetailText, { color: theme.colors.mutedForeground }]}>
                          Issued: {new Date(cert.issuedDate).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={styles.certDetail}>
                        <CheckCircle size={14} color={theme.colors.success} />
                        <Text style={[styles.certDetailText, { color: theme.colors.success }]}>
                          Score: {cert.score}%
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.certActions}>
                      <TouchableOpacity
                        style={[styles.certButton, { backgroundColor: theme.colors.primary }]}
                        onPress={() => handleDownloadCertificate(cert.id)}
                      >
                        <Download size={16} color="#FFFFFF" />
                        <Text style={styles.certButtonText}>Download</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.certButtonSecondary, { borderColor: theme.colors.border, borderWidth: 1 }]}
                        onPress={() => handleShare(cert)}
                      >
                        <Share2 size={16} color={theme.colors.foreground} />
                        <Text style={[styles.certButtonSecondaryText, { color: theme.colors.foreground }]}>
                          Share
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
                <View id={`cert-${cert.id}`}>
                  <ViewShot
                    ref={viewShotRefs.current[cert.id]}
                    options={{ format: "png", quality: 1 }}
                  >
                    <View style={[styles.mockCert, { backgroundColor: '#ffffff', borderColor: '#1e3a8a' }]}>
                      <View style={styles.certHeader}>
                         <View style={styles.logoRow}>
                        {certSettings.includeWpLogo && certSettings.logoWpUrl ? (
                          <Image source={{ uri: certSettings.logoWpUrl }} style={styles.certLogo2} resizeMode="contain" />
                        ) : null}
                        {certSettings.includeLogo && certSettings.logoUrl ? (
                          <Image source={{ uri: certSettings.logoUrl }} style={styles.certLogo} resizeMode="contain" />
                        ) : null}
                        {certSettings.includeComLogo && certSettings.logoComUrl ? (
                          <Image source={{ uri: certSettings.logoComUrl }} style={styles.certLogo} resizeMode="contain" />
                        ) : null}
                        </View>
                        <Text style={[styles.certCompany, { color: '#1e3a8a' }]}>
                          {certSettings.companyName || 'ETHICSSHIELD'}
                        </Text>
                        <View style={styles.certHeaderDivider} />
                        <Text style={[styles.certOfCompletion, { color: '#374151' }]}>
                          Certificate of Completion
                        </Text>
                      </View>

                      <View style={styles.certBody}>
                        <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                          This is to certify that
                        </Text>
                        <Text style={[styles.certName, { color: '#111827', borderBottomColor: '#1e3a8a' }]}>
                          {user ? JSON.parse(user).name : 'John Doe'}
                        </Text>
                        <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                          has successfully completed the
                        </Text>
                        <Text style={[styles.certCourse, { color: '#1e3a8a' }]}>
                          {cert.title}
                        </Text>
                        <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                          and demonstrated proficiency in workplace{"\n"}practices and scoring {cert.score}%
                        </Text>
                      </View>

                      <View style={styles.certFooter}>
                         <View style={styles.signature}>
                          <View style={[styles.signatureLine, { borderTopColor: '#fff' }]} />
                          <Text style={[styles.signatureName, { color: '#fff' }]}>
                            {/* {certSettings.signatoryName || 'Venkat'} */}-
                          </Text>
                          <Text style={[styles.signatureTitle, { color: '#fff' }]}>
                            {/* {certSettings.signatoryTitle || 'CHRO, ACME Enterprises'} */}-
                          </Text>
                        </View>
                        <View style={styles.dateBlock}>
                          <Text style={[styles.dateLabel, { color: '#6b7280' }]}>
                            Date:
                          </Text>
                          <Text style={[styles.dateValue, { color: '#111827' }]}>
                            {new Date(cert.issuedDate).toLocaleDateString()}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </ViewShot>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {certificates.length === 0 && (
        <View style={[styles.certPreview, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.previewTitle, { color: theme.colors.foreground }]}>
            Certificate Preview
          </Text>
          <View style={[styles.mockCert, { backgroundColor: '#ffffff', borderColor: '#1e3a8a' }]}>
            <View style={styles.certHeader}>
              <View style={styles.logoRow}>
                {certSettings.includeWpLogo && certSettings.logoWpUrl ? (
                  <Image source={{ uri: certSettings.logoWpUrl }} style={styles.certLogo2} resizeMode="contain" />
                ) : null}
                {certSettings.includeLogo && certSettings.logoUrl ? (
                  <Image source={{ uri: certSettings.logoUrl }} style={styles.certLogo} resizeMode="contain" />
                ) : null}
                {certSettings.includeComLogo && certSettings.logoComUrl ? (
                  <Image source={{ uri: certSettings.logoComUrl }} style={styles.certLogo} resizeMode="contain" />
                ) : null}
              </View>
              <Text style={[styles.certCompany, { color: '#1e3a8a' }]}>
                {certSettings.companyName || 'ETHICSSHIELD'}
              </Text>
              <View style={styles.certHeaderDivider} />
              <Text style={[styles.certOfCompletion, { color: '#374151' }]}>
                Certificate of Completion
              </Text>
            </View>

            <View style={styles.certBody}>
              <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                This is to certify that
              </Text>
              <Text style={[styles.certName, { color: '#111827', borderBottomColor: '#1e3a8a' }]}>
                {user ? JSON.parse(user).name : 'Your Name'}
              </Text>
              <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                has successfully completed all
              </Text>
              <Text style={[styles.certCourse, { color: '#1e3a8a' }]}>
                Aparna Ethical Shield E-Learning Policies
              </Text>
              <Text style={[styles.certBodyText, { color: '#6b7280' }]}>
                and demonstrated proficiency in workplace{"\n"}practices
              </Text>
            </View>

            <View style={styles.certFooter}>
              <View style={styles.signature}>
                {/* <View style={[styles.signatureLine, { borderTopColor: '#374151' }]} /> */}
                <Text style={[styles.signatureName, { color: '#ffffff' }]}>
                  {'  '}
                  {/* {certSettings.signatoryName || 'Venkat'} */}
                </Text>
                {/* <Text style={[styles.signatureTitle, { color: '#6b7280' }]}>
                  {certSettings.signatoryTitle || 'CHRO, ACME Enterprises'}
                </Text> */}
              </View>
              <View style={styles.dateBlock}>
                <Text style={[styles.dateLabel, { color: '#6b7280' }]}>
                  Date:
                </Text>
                <Text style={[styles.dateValue, { color: '#111827' }]}>
                  [Issue Date]
                </Text>
              </View>
            </View>
          </View>
          <Text style={[styles.previewNote, { color: theme.colors.mutedForeground }]}>
            Complete all policies with 80%+ to receive your personalized certificate
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
  },
  subtitle: {
    fontSize: fontSize.sm,
  },
  progressCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  progressTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  progressSubtitle: {
    fontSize: fontSize.sm,
  },
  policyChecklist: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  policyCheckItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  policyCheckText: {
    fontSize: fontSize.sm,
    flex: 1,
  },
  policyScoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  policyScoreText: {
    fontSize: 11,
    fontWeight: fontWeight.semibold as any,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 8,
    marginTop: spacing.xs,
  },
  infoBoxText: {
    fontSize: fontSize.sm,
    flex: 1,
    lineHeight: 20,
  },
  emptyState: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold as any,
  },
  emptyText: {
    fontSize: fontSize.base,
    textAlign: 'center',
    lineHeight: 22,
  },
  requirements: {
    borderRadius: 8,
    padding: spacing.md,
    width: '100%',
    marginTop: spacing.md,
  },
  requirementsTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.sm,
  },
  requirementsList: {
    gap: spacing.sm,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  requirementText: {
    fontSize: fontSize.sm,
  },
  certificatesList: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  certificateCard: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  certBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  certContent: {
    flex: 1,
    gap: spacing.sm,
  },
  logoRow: {
  flexDirection: 'row',
  justifyContent: 'space-between', // left, center, right
  alignItems: 'center',
  width: '100%',
  marginBottom: 10,
},
certLogo2: {
  width: 117,
  height: 200,
},
certLogo: {
  width: 100,
  height: 100,
  marginBottom: 8,
},
  certTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  certDetails: {
    gap: spacing.xs,
  },
  certDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  certDetailText: {
    fontSize: fontSize.sm,
  },
  certActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  certButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
  },
  certButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  certButtonSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
  },
  certButtonSecondaryText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  certPreview: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  previewTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  mockCert: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 28,
    gap: 0,
    overflow: 'hidden' as const,
  },
  certHeader: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 8,
  },
  certHeaderDivider: {
    width: 60,
    height: 2,
    backgroundColor: '#1e3a8a',
    marginVertical: 6,
  },
  certCompany: {
    fontSize: 22,
    fontWeight: '700' as const,
    letterSpacing: 3,
    textAlign: 'center' as const,
  },
  certOfCompletion: {
    fontSize: 15,
    fontWeight: '400' as const,
    textAlign: 'center' as const,
    letterSpacing: 0.5,
  },
  certBody: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  certBodyText: {
    fontSize: 13,
    textAlign: 'center' as const,
    lineHeight: 20,
  },
  certName: {
    fontSize: 24,
    fontWeight: '700' as const,
    borderBottomWidth: 2,
    paddingBottom: 6,
    paddingHorizontal: 24,
    textAlign: 'center' as const,
    marginVertical: 4,
  },
  certCourse: {
    fontSize: 17,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
    lineHeight: 24,
    marginTop: 4,
  },
  certFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 8,
  },
  signature: {
    alignItems: 'center',
    gap: 4,
  },
  signatureLine: {
    width: 130,
    borderTopWidth: 1,
    marginBottom: 4,
  },
  signatureName: {
    fontSize: 14,
    fontWeight: '600' as const,
    textAlign: 'center' as const,
  },
  signatureTitle: {
    fontSize: 11,
    textAlign: 'center' as const,
  },
  dateBlock: {
    alignItems: 'flex-end',
    gap: 4,
  },
  dateLabel: {
    fontSize: 11,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '500' as const,
  },
  previewNote: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    fontStyle: 'italic' as any,
  },
});
