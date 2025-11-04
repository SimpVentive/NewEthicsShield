import React, { useRef, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';

export interface SecureFile {
  name: string;
  uri: string;
  type?: string;
  size?: number;
  file?: File; // for web drag-and-drop
}

interface SecureFileUploadProps {
  files: SecureFile[];
  onFilesChange: (files: SecureFile[]) => void;
  complaintId?: string;
  testID?: string;
}

export const SecureFileUpload: React.FC<SecureFileUploadProps> = ({
  files,
  onFilesChange,
  complaintId,
  testID,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // 📱 Pick file (Native)
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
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
    } catch (error) {
      console.error('File picker error:', error);
    }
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
      file
    }));

    onFilesChange([...files, ...newFiles]);
    event.target.value = ''; // reset for re-uploading same file
  };

  // 🗑️ Remove a file
  const handleRemove = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    onFilesChange(updatedFiles);
  };

  // 🌐 Drag & Drop (Web)
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files || []);
    if (!droppedFiles.length) return;

    const newFiles = droppedFiles.map((file) => ({
      name: file.name,
      uri: URL.createObjectURL(file),
      type: file.type,
      size: file.size,
      file
    }));

    onFilesChange([...files, ...newFiles]);
  };

  const handleBrowseClick = () => {
    inputRef.current?.click();
  };

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>Attach Files</Text>

      {Platform.OS === 'web' ? (
        <View
          style={[
            styles.webDropZone,
            isDragging && { borderColor: '#007bff', backgroundColor: '#f0f8ff' },
          ]}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <Ionicons name="cloud-upload-outline" size={40} color="#007bff" />
          <Text style={{ textAlign: 'center', marginTop: 4 }}>
            Drag & Drop files here or{' '}
            <Text
              onPress={handleBrowseClick}
              style={{ color: '#007bff', fontWeight: 'bold', textDecorationLine: 'underline' }}
            >
              browse
            </Text>
          </Text>

          {/* Hidden input for Web */}
          <input
            ref={inputRef}
            type="file"
            multiple
            onChange={handleWebFileUpload}
            style={{ display: 'none' }}
          />
        </View>
      ) : (
        <TouchableOpacity style={styles.uploadButton} onPress={pickDocument}>
          <Ionicons name="cloud-upload-outline" size={20} color="#fff" />
          <Text style={styles.uploadButtonText}>Select Files</Text>
        </TouchableOpacity>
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
                  <Ionicons name="document-outline" size={24} color="#555" />
                )}
                <Text style={styles.fileName} numberOfLines={1}>
                  {item.name}
                </Text>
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
