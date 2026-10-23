import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/contexts/LanguageContext';

export interface SecureFile {
  name: string;
  uri: string;
  type?: string;
  size?: number;
  file?: File;
}

interface SecureFileUploadProps {
  files: SecureFile[];
  onFilesChange: (files: SecureFile[]) => void;
  testID?: string;
}

const MAX_FILES = 100;

export const SecureFileUpload: React.FC<SecureFileUploadProps> = ({
  files,
  onFilesChange,
  testID,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { t } = useLanguage();

  // 🖼️ Pick Images / Videos
  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'], // ✅ fixed: was MediaTypeOptions.All (deprecated)
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (result.canceled) return;

    const newFiles = result.assets.map((asset) => ({
      name: asset.fileName ?? 'media',
      uri: asset.uri,
      type: asset.mimeType,
      size: asset.fileSize,
    }));

    onFilesChange([...files, ...newFiles]);
  };

  // 📄 Pick Documents (PDF, DOC, etc.)
  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/csv',
        'text/plain',
      ],
      multiple: true,
      copyToCacheDirectory: true,
    });

    if (result.canceled) return;

    const newFiles = result.assets.map((file) => ({
      name: file.name,
      uri: file.uri,
      type: file.mimeType,
      size: file.size,
    }));

    onFilesChange([...files, ...newFiles]);
  };
  const ACCEPT_TYPES = `
  image/*,
  video/*,
  application/pdf,
  .csv,
  .xls,
  .xlsx,
  .doc,
  .docx,
  .ppt,
  .pptx,
  .txt,
  `;
  const handleWebFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain', // ✅ txt
      'text/csv',
    ];

    const mediaFiles = selectedFiles.filter((file) => {
      return (
        file.type.startsWith('image/') ||
        file.type.startsWith('video/') ||
        allowedTypes.includes(file.type)
      );
    });

    if (mediaFiles.length !== selectedFiles.length) {
      Alert.alert('Info', 'Only images, videos, PDF, Word, Excel, PPT, CSV, TXT files are allowed');
    }

    if (mediaFiles.length === 0) return;

    const newFiles = mediaFiles.map((file) => ({
      name: file.name,
      uri: URL.createObjectURL(file),
      type: file.type,
      size: file.size,
      file,
    }));

    onFilesChange([...files, ...newFiles]);
    event.target.value = '';
  };

  const handleRemove = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>{t.report.attachFiles}</Text>
      <Text style={styles.hint}>Photos, Videos, Pdf, Doc etc</Text>
      {/* only (max {MAX_FILES} files )*/}

      {Platform.OS === 'web' ? (
        <View style={styles.webDropZone}>
          <Ionicons name="cloud-upload-outline" size={40} color="#007bff" />
          <Text onPress={() => inputRef.current?.click()}>{t.report.browse}</Text>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT_TYPES}
            onChange={handleWebFileUpload}
            style={{ display: 'none' }}
          />
        </View>
      ) : (
        <>
          <TouchableOpacity style={styles.uploadButton} onPress={pickMedia}>
            <Ionicons name="images-outline" size={20} color="#fff" />
            <Text style={styles.uploadButtonText}>Select Photos / Videos</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.uploadButton, { marginTop: 8 }]} onPress={pickDocument}>
            <Ionicons name="document-outline" size={20} color="#fff" />
            <Text style={styles.uploadButtonText}>Select Documents</Text>
          </TouchableOpacity>
        </>
      )}

      {/* ✅ Fixed: replaced FlatList with View + .map() to avoid nesting inside ScrollView */}
      {files.length > 0 && (
        <View style={styles.fileListContainer}>
          <Text style={styles.fileCount}>{files.length} file(s) selected</Text>
          {files.map((item, index) => (
            <View key={`${item.name}-${index}`} style={styles.fileItem}>
              <View style={styles.fileInfo}>
                {item.type?.startsWith('image/') ? (
                  <Image source={{ uri: item.uri }} style={styles.thumbnail} />
                ) : item.type?.startsWith('video/') ? (
                  <View style={styles.videoThumbnail}>
                    <Ionicons name="videocam-outline" size={22} color="#fff" />
                  </View>
                ) : (
                  <View style={styles.videoThumbnail}>
                    <Ionicons name="document-outline" size={22} color="#fff" />
                  </View>
                )}
                <View style={styles.fileDetails}>
                  <Text numberOfLines={1} style={styles.fileName}>
                    {item.name}
                  </Text>
                  <Text style={styles.fileSize}>{formatFileSize(item.size)}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleRemove(index)} style={styles.removeButton}>
                <Ionicons name="trash-outline" size={20} color="red" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600' as const,
    marginBottom: 4,
    color: '#1a1a1a',
  },
  hint: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  uploadButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  fileListContainer: {
    marginTop: 16,
  },
  fileCount: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  fileItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileDetails: {
    flex: 1,
    marginLeft: 12,
  },
  fileName: {
    fontSize: 14,
    color: '#1a1a1a',
    fontWeight: '500' as const,
  },
  fileSize: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 6,
  },
  videoThumbnail: {
    width: 44,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#6c757d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButton: {
    padding: 8,
  },
  webDropZone: {
    borderWidth: 2,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
  },
});

export default SecureFileUpload;