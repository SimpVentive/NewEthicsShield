import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Upload, File, X } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';

interface Evidence {
  id: string;
  name: string;
  size: string;
}

export default function EvidenceScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [files, setFiles] = useState<Evidence[]>([]);

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const handleUpload = () => {
    console.log('Opening file picker...');
    const newFile: Evidence = {
      id: Date.now().toString(),
      name: `document_${files.length + 1}.pdf`,
      size: '2.5 MB',
    };
    setFiles([...files, newFile]);
  };

  const handleRemoveFile = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
  };

  const handleContinue = () => {
    console.log('Evidence files:', files);
    router.push('/review');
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
          Upload Evidence
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          Attach documents, images, or other supporting evidence (optional)
        </Text>

        <Pressable
          onPress={handleUpload}
          style={({ pressed }) => [
            styles.uploadArea,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          testID="upload-button"
        >
          <Upload size={48} color={theme.colors.mutedForeground} />
          <Text style={[styles.uploadText, { color: theme.colors.foreground }]}>
            Tap to upload files
          </Text>
          <Text style={[styles.uploadHint, { color: theme.colors.mutedForeground }]}>
            PDF, DOC, JPG, PNG up to 10MB
          </Text>
        </Pressable>

        {files.length > 0 && (
          <View style={styles.filesList}>
            <Text style={[styles.filesTitle, { color: theme.colors.foreground }]}>
              Uploaded Files ({files.length})
            </Text>
            {files.map((file) => (
              <View
                key={file.id}
                style={[
                  styles.fileCard,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <View style={styles.fileInfo}>
                  <View
                    style={[
                      styles.fileIcon,
                      { backgroundColor: '#1e3a8a' + '20' },
                    ]}
                  >
                    <File size={20} color="#1e3a8a" />
                  </View>
                  <View style={styles.fileDetails}>
                    <Text
                      style={[
                        styles.fileName,
                        { color: theme.colors.cardForeground },
                      ]}
                    >
                      {file.name}
                    </Text>
                    <Text
                      style={[
                        styles.fileSize,
                        { color: theme.colors.mutedForeground },
                      ]}
                    >
                      {file.size}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => handleRemoveFile(file.id)}
                  style={({ pressed }) => [
                    styles.removeButton,
                    { opacity: pressed ? 0.5 : 1 },
                  ]}
                  testID={`remove-file-${file.id}`}
                >
                  <X size={20} color="#ef4444" />
                </Pressable>
              </View>
            ))}
          </View>
        )}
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
    lineHeight: 22,
  },
  uploadArea: {
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed' as const,
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  uploadText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  uploadHint: {
    fontSize: fontSize.sm,
  },
  filesList: {
    gap: spacing.sm,
  },
  filesTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.xs,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileDetails: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  fileSize: {
    fontSize: fontSize.sm,
  },
  removeButton: {
    padding: spacing.xs,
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
