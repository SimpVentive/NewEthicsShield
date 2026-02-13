import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Share, Platform } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { Award, Download, Share2, Calendar, CheckCircle } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

interface Certificate {
  id: string;
  title: string;
  issuedDate: string;
  score: number;
  downloadUrl?: string;
}

interface CertificationTabProps {
  trainingType: 'posh' | 'safety' | 'code-of-conduct' | 'gifts-hospitality' | 'whistle-blower';
}

export default  function CertificationTab({ trainingType }: CertificationTabProps) {
  const { theme } = useTheme();
  const [user, setUser] = React.useState<string | null>(null);
  const backendType = (trainingType === 'code-of-conduct' || trainingType === 'gifts-hospitality' || trainingType === 'whistle-blower') ? 'posh' as const : trainingType;
  const certificatesQuery = trpc.learning.getCertificates.useQuery({ trainingType: backendType }, { enabled: trainingType === 'posh' || trainingType === 'safety' });
  const certificates: Certificate[] = certificatesQuery.data?.certificates || [];
  useEffect(() => {
    const fetchUser = async () => {
      const user = await AsyncStorage.getItem("user"); 
      console.log("[CertificationTab] Fetched user from storage:", user ? JSON.parse(user) : "None");
      setUser(user);
    };
    fetchUser();
  }, []);
  const viewShotRefs = useRef<{ [key: string]: React.RefObject<any> }>({});


  //const certificatesQuery = trpc.learning.getCertificates.useQuery({ trainingType });


  



  const handleShare = async (cert: Certificate) => {
    try {
      await Share.share({
        message: `I've earned the ${cert.title} certification from EthicsShield! 🎓`,
        title: 'My Certification',
      });
    } catch (error) {
      console.error('Share error:', error);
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

        const canvas = await html2canvas(element, {
          scale: 3,
          useCORS: true,
        });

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
            {trainingType === 'posh' ? 'Your earned ethics certifications' : 'Your earned safety certifications'}
          </Text>
        </View>
      </View>

      {certificates.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Award size={64} color={theme.colors.mutedForeground} style={{ opacity: 0.3 }} />
          <Text style={[styles.emptyTitle, { color: theme.colors.foreground }]}>
            No Certifications Yet
          </Text>
          <Text style={[styles.emptyText, { color: theme.colors.mutedForeground }]}>
            {trainingType === 'posh' 
              ? 'Complete the Ethics Quiz with a score of 70% or higher to earn your certification.'
              : 'Complete the Safety Quiz with a score of 70% or higher to earn your certification.'}
          </Text>
          <View style={[styles.requirements, { backgroundColor: theme.colors.muted }]}>
            <Text style={[styles.requirementsTitle, { color: theme.colors.foreground }]}>
              To Earn Your Certificate:
            </Text>
            <View style={styles.requirementsList}>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Watch the training video
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Take the ethics quiz
                </Text>
              </View>
              <View style={styles.requirementItem}>
                <CheckCircle size={16} color={theme.colors.primary} />
                <Text style={[styles.requirementText, { color: theme.colors.mutedForeground }]}>
                  Score 70% or higher
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.certificatesList}>
          {certificates.map((cert) =>  {
  if (!viewShotRefs.current[cert.id]) {
    viewShotRefs.current[cert.id] = React.createRef();
  }

  return(
            <View
              key={cert.id}
              
            ><View style={[styles.certificateCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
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
                  <View style={[styles.mockCert, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
          <View style={styles.certHeader}>
            <Text style={[styles.certCompany, { color: theme.colors.primary }]}>
              ETHICSSHIELD
            </Text>
            <Text style={[styles.certOfCompletion, { color: theme.colors.foreground }]}>
              Certificate of Completion
            </Text>
          </View>

          <View style={styles.certBody}>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              This is to certify that
            </Text>
            <Text style={[styles.certName, { color: theme.colors.foreground }]}>
              {user ? JSON.parse(user).name : 'John Doe'}
            </Text>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              has successfully completed the
            </Text>
            <Text style={[styles.certCourse, { color: theme.colors.foreground }]}>
              {cert.title}
            </Text>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              and demonstrated proficiency in workplace practices and scoring {cert.score}%
            </Text>
          </View>

          <View style={styles.certFooter}>
            <View style={styles.signature}>
              <View style={[styles.signatureLine, { borderTopColor: theme.colors.border }]} />
              <Text style={[styles.signatureName, { color: theme.colors.foreground }]}>
                Venkat
              </Text>
              <Text style={[styles.signatureTitle, { color: theme.colors.mutedForeground }]}>
                CHRO, ACME Enterprises
              </Text>
            </View>
            <View style={styles.dateBlock}>
              <Text style={[styles.dateLabel, { color: theme.colors.mutedForeground }]}>
                Date:
              </Text>
              <Text style={[styles.dateValue, { color: theme.colors.foreground }]}>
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
        <View style={[styles.mockCert, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
          <View style={styles.certHeader}>
            <Text style={[styles.certCompany, { color: theme.colors.primary }]}>
              ETHICSSHIELD
            </Text>
            <Text style={[styles.certOfCompletion, { color: theme.colors.foreground }]}>
              Certificate of Completion
            </Text>
          </View>

          <View style={styles.certBody}>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              This is to certify that
            </Text>
            <Text style={[styles.certName, { color: theme.colors.foreground }]}>
              {user ? JSON.parse(user).name : 'John Doe'}
            </Text>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              has successfully completed the
            </Text>
            <Text style={[styles.certCourse, { color: theme.colors.foreground }]}>
              {trainingType === 'posh' ? 'Ethics Course' : 'Workplace Safety Training'}
            </Text>
            <Text style={[styles.certBodyText, { color: theme.colors.mutedForeground }]}>
              {trainingType === 'posh' 
                ? 'and demonstrated proficiency in ethical workplace practices'
                : 'and demonstrated proficiency in workplace safety practices'}
            </Text>
          </View>

          <View style={styles.certFooter}>
            <View style={styles.signature}>
              <View style={[styles.signatureLine, { borderTopColor: theme.colors.border }]} />
              <Text style={[styles.signatureName, { color: theme.colors.foreground }]}>
                Venkat
              </Text>
              <Text style={[styles.signatureTitle, { color: theme.colors.mutedForeground }]}>
                CHRO, Acme Enterprises
              </Text>
            </View>
            <View style={styles.dateBlock}>
              <Text style={[styles.dateLabel, { color: theme.colors.mutedForeground }]}>
                Date:
              </Text>
              <Text style={[styles.dateValue, { color: theme.colors.foreground }]}>
                [Issue Date]
              </Text>
            </View>
          </View>
        </View>
        <Text style={[styles.previewNote, { color: theme.colors.mutedForeground }]}>
          Complete the quiz to receive your personalized certificate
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
    borderRadius: 8,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  certHeader: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingBottom: spacing.md,
  },
  certCompany: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    letterSpacing: 2,
  },
  certOfCompletion: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.normal as any,
  },
  certBody: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  certBodyText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  certName: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    borderBottomWidth: 1,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  certCourse: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold as any,
  },
  certFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
  },
  signature: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  signatureLine: {
    width: 120,
    borderTopWidth: 1,
    marginBottom: spacing.xs,
  },
  signatureName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  signatureTitle: {
    fontSize: fontSize.xs,
  },
  dateBlock: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  dateLabel: {
    fontSize: fontSize.xs,
  },
  dateValue: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  previewNote: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    fontStyle: 'italic' as any,
  },
});
