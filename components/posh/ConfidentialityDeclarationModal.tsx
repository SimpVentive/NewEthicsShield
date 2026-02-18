import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Animated,
  Alert,
} from 'react-native';
import {
  Shield,
  Lock,
  FileCheck,
  AlertTriangle,
  X,
  CheckCircle,
  PenTool,
} from 'lucide-react-native';

interface ConfidentialityDeclarationModalProps {
  visible: boolean;
  onClose: () => void;
  onSign: (signature: string) => Promise<void>;
  declarationText: string;
  userName: string;
  caseId: string;
  isLoading?: boolean;
  existingDeclaration?: {
    id: string;
    status: string;
    signedAt: string | null;
    expiresAt: string;
  } | null;
}

export default function ConfidentialityDeclarationModal({
  visible,
  onClose,
  onSign,
  declarationText,
  userName,
  caseId,
  isLoading = false,
  existingDeclaration,
}: ConfidentialityDeclarationModalProps) {
  const [hasScrolledToEnd, setHasScrolledToEnd] = useState<boolean>(false);
  const [acknowledged, setAcknowledged] = useState<boolean>(false);
  const [signature, setSignature] = useState<string>('');
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      setHasScrolledToEnd(false);
      setAcknowledged(false);
      setSignature('');
    }
  }, [visible, fadeAnim]);

  const handleScroll = useCallback((event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 40;
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom) {
      setHasScrolledToEnd(true);
    }
  }, []);

  const handleSign = async () => {
    if (!signature.trim()) {
      Alert.alert('Signature Required', 'Please type your full name as digital signature');
      return;
    }
    if (signature.trim().toLowerCase() !== userName.trim().toLowerCase()) {
      Alert.alert(
        'Signature Mismatch',
        'Your digital signature must match your registered name exactly.'
      );
      return;
    }

    setIsSigning(true);
    try {
      await onSign(signature.trim());
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to sign declaration');
    } finally {
      setIsSigning(false);
    }
  };

  const isAlreadySigned = existingDeclaration?.status === 'signed';

  return (
    <Modal visible={visible} animationType="slide" transparent testID="confidentiality-modal">
      <View style={styles.overlay}>
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.shieldIcon}>
                <Shield size={22} color="#dc2626" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Section 16 Declaration</Text>
                <Text style={styles.headerSubtitle}>POSH Act Confidentiality</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton} testID="close-declaration">
              <X size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View style={styles.caseBar}>
            <Lock size={14} color="#b45309" />
            <Text style={styles.caseBarText}>Case: {caseId}</Text>
            {isAlreadySigned && (
              <View style={styles.signedBadge}>
                <CheckCircle size={12} color="#059669" />
                <Text style={styles.signedBadgeText}>Signed</Text>
              </View>
            )}
          </View>

          {isAlreadySigned ? (
            <View style={styles.alreadySignedContainer}>
              <CheckCircle size={48} color="#059669" />
              <Text style={styles.alreadySignedTitle}>Declaration Active</Text>
              <Text style={styles.alreadySignedText}>
                You have already signed the confidentiality declaration for this case.
              </Text>
              {existingDeclaration?.signedAt && (
                <Text style={styles.alreadySignedDate}>
                  Signed: {new Date(existingDeclaration.signedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              )}
              <Text style={styles.alreadySignedExpiry}>
                Expires: {new Date(existingDeclaration!.expiresAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </Text>
              <TouchableOpacity style={styles.continueButton} onPress={onClose}>
                <Text style={styles.continueButtonText}>Continue to Case</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.warningBanner}>
                <AlertTriangle size={16} color="#dc2626" />
                <Text style={styles.warningText}>
                  You must read and sign this declaration before accessing case details. Breach of
                  confidentiality is punishable under the POSH Act.
                </Text>
              </View>

              <ScrollView
                style={styles.declarationScroll}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                testID="declaration-scroll"
              >
                <Text style={styles.declarationText}>{declarationText}</Text>
                <View style={styles.scrollEndMarker}>
                  <FileCheck size={20} color="#6b7280" />
                  <Text style={styles.scrollEndText}>End of Declaration</Text>
                </View>
              </ScrollView>

              {!hasScrolledToEnd && (
                <View style={styles.scrollHint}>
                  <Text style={styles.scrollHintText}>↓ Scroll to read the full declaration</Text>
                </View>
              )}

              <View style={styles.signSection}>
                <TouchableOpacity
                  style={styles.acknowledgeRow}
                  onPress={() => setAcknowledged(!acknowledged)}
                  disabled={!hasScrolledToEnd}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      acknowledged && styles.checkboxChecked,
                      !hasScrolledToEnd && styles.checkboxDisabled,
                    ]}
                  >
                    {acknowledged && <CheckCircle size={16} color="#fff" />}
                  </View>
                  <Text
                    style={[
                      styles.acknowledgeText,
                      !hasScrolledToEnd && styles.acknowledgeTextDisabled,
                    ]}
                  >
                    I have read, understood, and agree to abide by the above declaration under
                    Section 16 of the POSH Act, 2013.
                  </Text>
                </TouchableOpacity>

                <View style={styles.signatureSection}>
                  <View style={styles.signatureLabel}>
                    <PenTool size={14} color="#374151" />
                    <Text style={styles.signatureLabelText}>
                      Digital Signature (type your full name: {userName})
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.signatureInput,
                      !acknowledged && styles.signatureInputDisabled,
                    ]}
                    placeholder={`Type "${userName}" as your signature`}
                    placeholderTextColor="#9ca3af"
                    value={signature}
                    onChangeText={setSignature}
                    editable={acknowledged}
                    testID="signature-input"
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.signButton,
                    (!acknowledged || !signature.trim() || isSigning) && styles.signButtonDisabled,
                  ]}
                  onPress={handleSign}
                  disabled={!acknowledged || !signature.trim() || isSigning}
                  testID="sign-button"
                >
                  {isSigning || isLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <Shield size={18} color="#fff" />
                      <Text style={styles.signButtonText}>Sign Declaration & Access Case</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 12,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: '95%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shieldIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#991b1b',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#b91c1c',
    marginTop: 1,
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  caseBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fffbeb',
    borderBottomWidth: 1,
    borderBottomColor: '#fde68a',
  },
  caseBarText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#92400e',
    flex: 1,
  },
  signedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  signedBadgeText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: '#059669',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    margin: 12,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: '#991b1b',
    lineHeight: 18,
  },
  declarationScroll: {
    maxHeight: 260,
    marginHorizontal: 12,
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  declarationText: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 20,
  },
  scrollEndMarker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  scrollEndText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as const,
  },
  scrollHint: {
    alignItems: 'center',
    paddingVertical: 6,
    backgroundColor: '#eff6ff',
  },
  scrollHintText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '500' as const,
  },
  signSection: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  acknowledgeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  checkboxDisabled: {
    opacity: 0.4,
  },
  acknowledgeText: {
    flex: 1,
    fontSize: 12,
    color: '#374151',
    lineHeight: 18,
  },
  acknowledgeTextDisabled: {
    color: '#9ca3af',
  },
  signatureSection: {
    marginBottom: 12,
  },
  signatureLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  signatureLabelText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#374151',
  },
  signatureInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1f2937',
    backgroundColor: '#fff',
    borderBottomWidth: 3,
    borderBottomColor: '#1e3a8a',
  },
  signatureInputDisabled: {
    backgroundColor: '#f3f4f6',
    borderBottomColor: '#d1d5db',
    opacity: 0.6,
  },
  signButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#dc2626',
    paddingVertical: 14,
    borderRadius: 10,
  },
  signButtonDisabled: {
    opacity: 0.5,
  },
  signButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#fff',
  },
  alreadySignedContainer: {
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  alreadySignedTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#059669',
  },
  alreadySignedText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center' as const,
  },
  alreadySignedDate: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500' as const,
  },
  alreadySignedExpiry: {
    fontSize: 12,
    color: '#b45309',
    fontWeight: '500' as const,
  },
  continueButton: {
    marginTop: 12,
    backgroundColor: '#059669',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 10,
  },
  continueButtonText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: '#fff',
  },
});
