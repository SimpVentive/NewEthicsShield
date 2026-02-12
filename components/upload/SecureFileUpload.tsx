import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet,
  FlatList,
  Image,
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

  // 💻 Web file handler
  const handleWebFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (!selectedFiles.length) return;

    const newFiles = selectedFiles.map((file) => ({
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

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>{t.report.attachFiles}</Text>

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
    fontWeight: '600',
    marginBottom: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  uploadButtonText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
  },
  fileItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileName: {
    marginLeft: 8,
    flexShrink: 1,
  },
  thumbnail: {
    width: 30,
    height: 30,
    borderRadius: 4,
    marginRight: 8,
  },
  webDropZone: {
    borderWidth: 2,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fafafa',
  },
});

export default SecureFileUpload;
