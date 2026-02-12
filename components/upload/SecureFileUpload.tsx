import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  FlatList,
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

const MAX_FILES = 10;

export const SecureFileUpload: React.FC<SecureFileUploadProps> = ({
  files,
  onFilesChange,
  testID,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { t } = useLanguage();

  // 🖼️ Pick Images / Videos (Android Photo Picker compliant)
  const pickMedia = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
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
      type: ['application/pdf', 'application/msword'],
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

  const handleWebFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    const mediaFiles = selectedFiles.filter(file => 
      file.type.startsWith('image/') || file.type.startsWith('video/')
    );

    if (mediaFiles.length !== selectedFiles.length) {
      Alert.alert('Info', 'Only photos and videos are allowed');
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
      <Text style={styles.hint}>Photos and videos only (max {MAX_FILES} files)</Text>

      {Platform.OS === 'web' ? (
        <View style={styles.webDropZone}>
          <Ionicons name="cloud-upload-outline" size={40} color="#007bff" />
          <Text onPress={() => inputRef.current?.click()}>
            {t.report.browse}
          </Text>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,video/*"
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

          <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
            <Ionicons name="document-outline" size={20} color="#fff" />
            <Text style={styles.uploadButtonText}>Select Documents</Text>
          </TouchableOpacity>
        </>
      )}

      {files.length > 0 && (
        <FlatList
          data={files}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item, index }) => (
            <View style={styles.fileItem}>
              <View style={styles.fileInfo}>
                {item.type?.startsWith('image/') ? (
                  <Image source={{ uri: item.uri }} style={styles.thumbnail} />
                ) : (
                  <Ionicons name="document-outline" size={24} />
                )}
                <Text numberOfLines={1}>{item.name}</Text>
              </View>
              <TouchableOpacity onPress={() => handleRemove(index)}>
                <Ionicons name="trash-outline" size={20} color="red" />
              </TouchableOpacity>
            </View>
          )}
        />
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
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    flex: 1,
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
  cameraButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#007bff',
  },
  cameraButtonText: {
    color: '#007bff',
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
  webText: {
    textAlign: 'center',
    marginTop: 8,
    color: '#333',
  },
  webHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  browseLink: {
    color: '#007bff',
    fontWeight: 'bold' as const,
    textDecorationLine: 'underline',
  },
});

export default SecureFileUpload;
