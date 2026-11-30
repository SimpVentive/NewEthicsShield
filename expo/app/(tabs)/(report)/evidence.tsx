import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable, Image, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import SecureFileUpload, { SecureFile } from '@/components/upload/SecureFileUpload';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import * as ImagePicker from 'expo-image-picker';
import { AlertCircle, Camera, CheckSquare, Image as ImageIcon, Square, X } from 'lucide-react-native';

export default function EvidenceScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { updateFiles, updateNoEvidenceVerbal, formData } = useComplaint();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [files, setFiles] = useState<SecureFile[]>(formData.files);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [verbalNoEvidence, setVerbalNoEvidence] = useState(formData.noEvidenceVerbal);
  const [showEvidenceError, setShowEvidenceError] = useState(false);
  // Complaints (safety and anonymous included) need evidence, unless the reporter ticks the verbal box
  const evidenceRequired = formData.reportType === 'complaint';
  const evidenceMissing = evidenceRequired && files.length === 0 && !verbalNoEvidence;

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Please allow camera access in your device settings to take photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images',
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setCapturedPhotos(prev => [...prev, uri]);

        // Convert to SecureFile format to merge with existing files
        const photoFile: SecureFile = {
          uri,
          name: `photo_${Date.now()}.jpg`,
          type: 'image/jpeg',
          size: result.assets[0].fileSize || 0,
        };
        setFiles(prev => [...prev, photoFile]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow photo library access in settings.');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const newPhotos = result.assets.map(a => a.uri);
        setCapturedPhotos(prev => [...prev, ...newPhotos]);

        const newFiles: SecureFile[] = result.assets.map(asset => ({
          uri: asset.uri,
          name: asset.fileName || `photo_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
          size: asset.fileSize || 0,
        }));
        setFiles(prev => [...prev, ...newFiles]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick files. Please try again.');
    }
  };

  const handleRemoveCapturedPhoto = (index: number) => {
    const uriToRemove = capturedPhotos[index];
    setCapturedPhotos(prev => prev.filter((_, i) => i !== index));
    setFiles(prev => prev.filter(f => f.uri !== uriToRemove));
  };

  const handleContinue = () => {
    if (evidenceMissing) {
      setShowEvidenceError(true);
      return;
    }
    updateFiles(files);
    updateNoEvidenceVerbal(verbalNoEvidence);
    router.push('/review');
  };

  const handleFilesChange = (newFiles: SecureFile[]) => {
    setFiles(newFiles);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Breadcrumbs steps={breadcrumbSteps} currentStep={3} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          {t.report.uploadEvidence}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          {t.report.uploadEvidenceDesc}
        </Text>

        {/* Camera Action Buttons */}
        {Platform.OS !== 'web' && (
          <View style={styles.cameraActions}>
            {/* Take Photo Button */}
            <Pressable
              onPress={handleTakePhoto}
              style={({ pressed }) => [
                styles.cameraButton,
                {
                  backgroundColor: theme.colors.primary + '15',
                  borderColor: theme.colors.primary,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Camera size={28} color={theme.colors.primary} />
              <Text style={[styles.cameraButtonTitle, { color: theme.colors.primary }]}>
                Take Photo
              </Text>
              <Text style={[styles.cameraButtonSubtitle, { color: theme.colors.mutedForeground }]}>
                Capture on the spot
              </Text>
            </Pressable>

            {/* Pick from Gallery Button */}
            <Pressable
              onPress={handlePickFromGallery}
              style={({ pressed }) => [
                styles.cameraButton,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <ImageIcon size={28} color={theme.colors.foreground} />
              <Text style={[styles.cameraButtonTitle, { color: theme.colors.foreground }]}>
                Gallery
              </Text>
              <Text style={[styles.cameraButtonSubtitle, { color: theme.colors.mutedForeground }]}>
                Choose existing files
              </Text>
            </Pressable>
          </View>
        )}

        {/* Captured Photos Preview Grid */}
        {capturedPhotos.length > 0 && (
          <View style={styles.photosSection}>
            <Text style={[styles.sectionLabel, { color: theme.colors.foreground }]}>
              Captured Photos ({capturedPhotos.length})
            </Text>
            <View style={styles.photosGrid}>
              {capturedPhotos.map((uri, index) => (
                <View key={index} style={styles.photoWrapper}>
                  <Image source={{ uri }} style={styles.photoThumb} resizeMode="cover" />
                  <Pressable
                    onPress={() => handleRemoveCapturedPhoto(index)}
                    style={[styles.removeBtn, { backgroundColor: '#ef4444' }]}
                  >
                    <X size={12} color="#fff" />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Divider */}
        {Platform.OS !== 'web' && (
          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
            <Text style={[styles.dividerText, { color: theme.colors.mutedForeground }]}>
              OR UPLOAD FILES
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
          </View>
        )}

        <SecureFileUpload
          files={files}
          onFilesChange={handleFilesChange}
          testID="evidence-upload"
        />

        {evidenceRequired && showEvidenceError && evidenceMissing && (
          <View style={[styles.messageBox, { borderColor: theme.colors.destructive, backgroundColor: theme.colors.destructive + '10' }]} testID="evidence-message">
            <AlertCircle size={20} color={theme.colors.destructive} />
            <Text style={[styles.messageText, { color: theme.colors.destructive }]}>
              Evidence is required. Please attach at least one file. In case of verbal harassment, tick "No files: this is verbal harassment" below and state the details as close to what transpired as possible in the description.
            </Text>
          </View>
        )}

        {/* {evidenceRequired && (
          <Pressable
            onPress={() => setVerbalNoEvidence(prev => !prev)}
            style={styles.checkRow}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: verbalNoEvidence }}
            testID="verbal-no-evidence"
          >
            {verbalNoEvidence
              ? <CheckSquare size={22} color={theme.colors.primary} />
              : <Square size={22} color={theme.colors.mutedForeground} />}
            <Text style={[styles.checkText, { color: theme.colors.foreground }]}>
              No files: this is verbal harassment
            </Text>
          </Pressable>
        )} */}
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
          onPress={handleContinue}
          testID="continue-button"
        >
          <Text style={styles.buttonText}>{t.actions.continue}</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  messageBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  messageText: {
    flex: 1,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  checkText: {
    fontSize: fontSize.base,
  },
  scroll: { flex: 1 },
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
    lineHeight: 22,
  },

  // Camera Action Buttons
  cameraActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  cameraButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    gap: spacing.xs,
  },
  cameraButtonTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  cameraButtonSubtitle: {
    fontSize: fontSize.xs,
    textAlign: 'center',
  },

  // Captured Photos Grid
  photosSection: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.sm,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  photoWrapper: {
    position: 'relative',
    width: 90,
    height: 90,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium as any,
    letterSpacing: 0.5,
  },

  // Footer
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