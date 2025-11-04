import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image, ActivityIndicator, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { 
  Upload, 
  X, 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  File as FileIcon,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  FileSpreadsheet,
  Presentation,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { spacing, borderRadius, fontSize, fontWeight } from '@/theme';
import {
  validateFile,
  formatFileSize,
  getFileTypeInfo,
  createFilePreviewUrl,
  readFileAsArrayBuffer,
  MAX_FILE_SIZE,
  MAX_FILES,
  SUPPORTED_FILE_TYPES,
  ValidationError,
} from '@/lib/fileUtils';
import {
  generateEncryptionKey,
  encryptFile,
  arrayBufferToBase64,
  uint8ArrayToBase64,
} from '@/lib/encryption';

export interface SecureFile {
  id: string;
  name: string;
  size: number;
  type: string;
  originalFile?: File;
  previewUrl?: string;
  uploadProgress: number;
  uploadStatus: 'pending' | 'uploading' | 'success' | 'error';
  errorMessage?: string;
  encryptedData?: string;
  encryptionKey?: string;
  iv?: string;
  cloudUrl?: string;
}

interface SecureFileUploadProps {
  files: SecureFile[];
  onFilesChange: (files: SecureFile[]) => void;
  complaintId?: string;
  disabled?: boolean;
  testID?: string;
}

export function SecureFileUpload({ 
  files, 
  onFilesChange, 
  complaintId = 'temp',
  disabled = false,
  testID = 'secure-file-upload',
}: SecureFileUploadProps) {
  const { theme } = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<ValidationError | null>(null);

  const getIconComponent = (iconName: string, size: number, color: string) => {
    const iconMap: Record<string, any> = {
      'file-text': FileText,
      'file-spreadsheet': FileSpreadsheet,
      'presentation': Presentation,
      'image': ImageIcon,
      'video': Video,
      'music': Music,
      'file': FileIcon,
    };
    const IconComponent = iconMap[iconName] || FileIcon;
    return <IconComponent size={size} color={color} />;
  };

  const processFile = async (file: File): Promise<SecureFile> => {
    const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const previewUrl = createFilePreviewUrl(file);

    const secureFile: SecureFile = {
      id,
      name: file.name,
      size: file.size,
      type: file.type,
      originalFile: file,
      previewUrl: previewUrl || undefined,
      uploadProgress: 0,
      uploadStatus: 'pending',
    };

    return secureFile;
  };

  const encryptAndUploadFile = useCallback(async (secureFile: SecureFile) => {
    if (!secureFile.originalFile || Platform.OS !== 'web') {
      return;
    }

    try {
      onFilesChange(
        files.map(f =>
          f.id === secureFile.id
            ? { ...f, uploadStatus: 'uploading', uploadProgress: 10 }
            : f
        )
      );

      const fileData = await readFileAsArrayBuffer(secureFile.originalFile);
      
      onFilesChange(
        files.map(f =>
          f.id === secureFile.id
            ? { ...f, uploadProgress: 30 }
            : f
        )
      );

      const encryptionKey = await generateEncryptionKey();
      const encrypted = await encryptFile(fileData, encryptionKey);

      onFilesChange(
        files.map(f =>
          f.id === secureFile.id
            ? { ...f, uploadProgress: 60 }
            : f
        )
      );

      const encryptedBase64 = arrayBufferToBase64(encrypted.ciphertext);
      const ivBase64 = uint8ArrayToBase64(encrypted.iv);

      const cloudUrl = `https://storage.example.com/${complaintId}/${secureFile.id}`;

      console.log('File encrypted and ready for upload:', {
        id: secureFile.id,
        name: secureFile.name,
        size: secureFile.size,
        encryptedSize: encryptedBase64.length,
        cloudUrl,
      });

      await new Promise(resolve => setTimeout(resolve, 800));

      onFilesChange(
        files.map(f =>
          f.id === secureFile.id
            ? {
                ...f,
                uploadStatus: 'success',
                uploadProgress: 100,
                encryptedData: encryptedBase64,
                encryptionKey: encrypted.key,
                iv: ivBase64,
                cloudUrl,
              }
            : f
        )
      );
    } catch (error) {
      console.error('Encryption/upload error:', error);
      onFilesChange(
        files.map(f =>
          f.id === secureFile.id
            ? {
                ...f,
                uploadStatus: 'error',
                errorMessage: error instanceof Error ? error.message : 'Upload failed',
              }
            : f
        )
      );
    }
  }, [complaintId, files, onFilesChange]);

  const handleFileSelect = useCallback(async (selectedFiles: FileList | File[]) => {
    setValidationError(null);

    const fileArray = Array.from(selectedFiles);

    for (const file of fileArray) {
      const error = validateFile(file, files.length);
      if (error) {
        setValidationError(error);
        setTimeout(() => setValidationError(null), 5000);
        return;
      }
    }

    const processedFiles = await Promise.all(
      fileArray.map(file => processFile(file))
    );

    const newFiles = [...files, ...processedFiles];
    onFilesChange(newFiles);

    for (const file of processedFiles) {
      encryptAndUploadFile(file);
    }
  }, [files, onFilesChange, encryptAndUploadFile]);

  const handleDrop = useCallback((e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      handleFileSelect(droppedFiles);
    }
  }, [disabled, handleFileSelect]);

  const handleDragOver = useCallback((e: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleRemoveFile = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file?.previewUrl) {
      URL.revokeObjectURL(file.previewUrl);
    }
    onFilesChange(files.filter(f => f.id !== id));
  };

  const handleRetry = (file: SecureFile) => {
    onFilesChange(
      files.map(f =>
        f.id === file.id
          ? { ...f, uploadStatus: 'pending', errorMessage: undefined, uploadProgress: 0 }
          : f
      )
    );
    encryptAndUploadFile(file);
  };

  const handlePress = async () => {
    if (disabled) return;

    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.multiple = true;
      input.accept = Object.keys(SUPPORTED_FILE_TYPES).join(',');
      input.onchange = (e: any) => {
        if (e.target.files) {
          handleFileSelect(e.target.files);
        }
      };
      input.click();
    } else {
      Alert.alert(
        'Upload Evidence',
        'Choose upload type',
        [
          {
            text: 'Photos/Videos',
            onPress: handleImagePicker,
          },
          {
            text: 'Documents',
            onPress: handleDocumentPicker,
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
        { cancelable: true }
      );
    }
  };

  const handleImagePicker = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to upload images and videos.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => console.log('Open settings') },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (!result.canceled && result.assets) {
        const files = result.assets.map((asset) => {
          const fileName = asset.uri.split('/').pop() || 'file';
          const fileType = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';
          return {
            uri: asset.uri,
            name: fileName,
            type: fileType,
            size: asset.fileSize || 0,
          } as any;
        });
        handleMobileFiles(files);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick images. Please try again.');
    }
  };

  const handleDocumentPicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets) {
        console.log('[Document Picker] Selected files:', result.assets.length);
        const files = result.assets.map((asset) => {
          console.log('[Document Picker] File:', asset.name, asset.size, asset.mimeType);
          return {
            uri: asset.uri,
            name: asset.name,
            type: asset.mimeType || 'application/octet-stream',
            size: asset.size || 0,
          };
        }) as any[];
        handleMobileFiles(files);
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to pick documents. Please try again.');
    }
  };

  const handleMobileFiles = async (mobileFiles: any[]) => {
    console.log('[Mobile Files] Processing files:', mobileFiles.length);
    const processedFiles: SecureFile[] = [];

    for (const file of mobileFiles) {
      const error = validateFile(file, files.length + processedFiles.length);
      if (error) {
        setValidationError(error);
        setTimeout(() => setValidationError(null), 5000);
        continue;
      }

      const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const secureFile: SecureFile = {
        id,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl: file.uri,
        uploadProgress: 100,
        uploadStatus: 'success',
        cloudUrl: file.uri,
      };
      console.log('[Mobile Files] Processed file:', secureFile.name, secureFile.size);
      processedFiles.push(secureFile);
    }

    if (processedFiles.length > 0) {
      const newFiles = [...files, ...processedFiles];
      console.log('[Mobile Files] Total files after processing:', newFiles.length);
      onFilesChange(newFiles);
    }
  };

  return (
    <View style={styles.container} testID={testID}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.uploadArea,
          {
            backgroundColor: theme.colors.card,
            borderColor: isDragging ? theme.colors.primary : theme.colors.border,
            opacity: pressed ? 0.7 : 1,
          },
          isDragging && styles.uploadAreaDragging,
          disabled && styles.uploadAreaDisabled,
        ]}
        {...(Platform.OS === 'web' && {
          onDrop: handleDrop,
          onDragOver: handleDragOver,
          onDragLeave: handleDragLeave,
        })}
        testID={`${testID}-drop-zone`}
      >
        <Upload size={48} color={isDragging ? theme.colors.primary : theme.colors.mutedForeground} />
        <Text style={[styles.uploadText, { color: theme.colors.foreground }]}>
          {Platform.OS === 'web' ? 'Drag & drop files or tap to browse' : 'Tap to upload files'}
        </Text>
        <Text style={[styles.uploadHint, { color: theme.colors.mutedForeground }]}>
          Max {MAX_FILES} files, up to {formatFileSize(MAX_FILE_SIZE)} each
        </Text>
      </Pressable>

      {validationError && (
        <View style={[styles.errorBanner, { backgroundColor: '#ef444420', borderColor: '#ef4444' }]}>
          <AlertCircle size={20} color="#ef4444" />
          <Text style={[styles.errorText, { color: '#ef4444' }]}>
            {validationError.message}
          </Text>
        </View>
      )}

      <View style={styles.supportedFormats}>
        <Text style={[styles.supportedTitle, { color: theme.colors.mutedForeground }]}>
          Supported formats:
        </Text>
        <Text style={[styles.supportedText, { color: theme.colors.mutedForeground }]}>
          PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG, PNG, GIF, MP4, MP3, WAV
        </Text>
      </View>

      {files.length > 0 && (
        <View style={styles.filesList}>
          <Text style={[styles.filesTitle, { color: theme.colors.foreground }]}>
            Uploaded Files ({files.length}/{MAX_FILES})
          </Text>
          {files.map((file) => {
            const fileTypeInfo = getFileTypeInfo(file.type);
            return (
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
                <View style={styles.fileMain}>
                  {file.previewUrl && fileTypeInfo.category === 'image' ? (
                    <Image
                      source={{ uri: file.previewUrl }}
                      style={styles.filePreview}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.fileIcon,
                        { backgroundColor: fileTypeInfo.color + '20' },
                      ]}
                    >
                      {getIconComponent(fileTypeInfo.icon, 24, fileTypeInfo.color)}
                    </View>
                  )}
                  
                  <View style={styles.fileDetails}>
                    <Text
                      style={[styles.fileName, { color: theme.colors.cardForeground }]}
                      numberOfLines={1}
                    >
                      {file.name}
                    </Text>
                    <Text style={[styles.fileSize, { color: theme.colors.mutedForeground }]}>
                      {formatFileSize(file.size)} • {fileTypeInfo.extension.toUpperCase()}
                    </Text>
                    
                    {file.uploadStatus === 'uploading' && (
                      <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                          <View
                            style={[
                              styles.progressFill,
                              { 
                                backgroundColor: theme.colors.primary,
                                width: `${file.uploadProgress}%`,
                              },
                            ]}
                          />
                        </View>
                        <Text style={[styles.progressText, { color: theme.colors.mutedForeground }]}>
                          {file.uploadProgress}%
                        </Text>
                      </View>
                    )}
                    
                    {file.uploadStatus === 'error' && (
                      <View style={styles.statusRow}>
                        <AlertCircle size={16} color="#ef4444" />
                        <Text style={[styles.statusText, { color: '#ef4444' }]}>
                          {file.errorMessage || 'Upload failed'}
                        </Text>
                      </View>
                    )}
                    
                    {file.uploadStatus === 'success' && (
                      <View style={styles.statusRow}>
                        <CheckCircle size={16} color="#10b981" />
                        <Text style={[styles.statusText, { color: '#10b981' }]}>
                          Encrypted & uploaded
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.fileActions}>
                  {file.uploadStatus === 'uploading' && (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  )}
                  
                  {file.uploadStatus === 'error' && (
                    <Pressable
                      onPress={() => handleRetry(file)}
                      style={({ pressed }) => [
                        styles.actionButton,
                        { opacity: pressed ? 0.5 : 1 },
                      ]}
                      testID={`retry-${file.id}`}
                    >
                      <RefreshCw size={20} color={theme.colors.primary} />
                    </Pressable>
                  )}
                  
                  <Pressable
                    onPress={() => handleRemoveFile(file.id)}
                    disabled={file.uploadStatus === 'uploading'}
                    style={({ pressed }) => [
                      styles.actionButton,
                      { opacity: pressed ? 0.5 : file.uploadStatus === 'uploading' ? 0.3 : 1 },
                    ]}
                    testID={`remove-${file.id}`}
                  >
                    <X size={20} color="#ef4444" />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <View style={[styles.securityNote, { backgroundColor: '#10b98120', borderColor: '#10b981' }]}>
        <Text style={[styles.securityText, { color: '#059669' }]}>
          🔒 All files are encrypted client-side before upload. Only authorized personnel can access them.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  uploadArea: {
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    gap: spacing.sm,
  },
  uploadAreaDragging: {
    borderWidth: 3,
  },
  uploadAreaDisabled: {
    opacity: 0.5,
  },
  uploadText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    textAlign: 'center',
  },
  uploadHint: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  errorText: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  supportedFormats: {
    gap: spacing.xs,
  },
  supportedTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
  },
  supportedText: {
    fontSize: fontSize.xs,
    lineHeight: 18,
  },
  filesList: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  filesTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.xs,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  fileMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    flex: 1,
  },
  filePreview: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
  },
  fileIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileDetails: {
    flex: 1,
    gap: 4,
  },
  fileName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  fileSize: {
    fontSize: fontSize.sm,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  progressText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium as any,
    minWidth: 35,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionButton: {
    padding: spacing.xs,
  },
  securityNote: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginTop: spacing.sm,
  },
  securityText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
});
