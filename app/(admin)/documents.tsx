import React, { useState } from 'react';
import * as FileSystem from 'expo-file-system';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Search, File, FileText, Image, Calendar, User, Download } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

export default function Documents() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');

  const { data, isLoading } = trpc.admin.documents.listDocuments.useQuery({
    page: 1,
    limit: 50,
  });

  const filteredDocuments = data?.documents.filter((doc) =>
    doc.fileName.toLowerCase().includes(searchText.toLowerCase())
  // ||
    //doc.category.toLowerCase().includes(searchText.toLowerCase())
  );

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('image')) return Image;
    if (fileType.includes('pdf') || fileType.includes('document')) return FileText;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const downloadFile = async (url: string, fileName: string) => {
    try {
      if (Platform.OS === 'web') {
        // ---------------------------------------
        // WEB DOWNLOAD METHOD
        // ---------------------------------------
        const response = await fetch(url);
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(blobUrl);

        return { success: true, path: blobUrl };
      }

      // ---------------------------------------
      // MOBILE (iOS + Android)
      // ---------------------------------------
      if (!FileSystem.documentDirectory) {
        throw new Error('Document directory not available');
      }
      const fileUri = FileSystem.documentDirectory + fileName;

      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        fileUri
      );

      const result = await downloadResumable.downloadAsync();
      if (!result) {
        throw new Error('Download failed');
      }
      const { uri } = result;

      return { success: true, path: uri };
    } catch (error: any) {
      console.log('File download error:', error);
      return { success: false, error: error.message };
    }
  }
  const handleDownload = async (url: string, fileName: string) => {

    const result = await downloadFile(url, fileName);

    if (result.success) {
      alert("Downloaded: " + result.path);
    } else {
      alert("Failed: " + result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Documents',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/admin-dashboard' as any)}
              style={{ marginLeft: 16 }}
            >
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search documents..."
            placeholderTextColor="#9ca3af"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <>
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{data?.documents.length || 0}</Text>
              <Text style={styles.statLabel}>Total Documents</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#10b981' }]}>
                {data?.documents.filter((d) => d.isAdmissible).length || 0}
              </Text>
              <Text style={styles.statLabel}>Admissible</Text>
            </View>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {filteredDocuments?.map((doc) => {
              const FileIcon = getFileIcon(doc.fileType);

              return (
                <View key={doc.id} style={styles.docCard}>
                  <View style={styles.docHeader}>
                    <FileIcon size={24} color="#1e3a8a" />
                    <View style={styles.docHeaderText}>
                      <Text style={styles.docFileName}>{doc.fileName}</Text>
                      {/* <Text style={styles.docCategory}>{doc.category}</Text> */}
                    </View>
                    {doc.isAdmissible && (
                      <View style={styles.admissibleBadge}>
                        <Text style={styles.admissibleText}>ADMISSIBLE</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.docInfo}>
                    <View style={styles.infoRow}>
                      <User size={14} color="#6b7280" />
                      <Text style={styles.infoText}>{doc.uploadedBy.name}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Calendar size={14} color="#6b7280" />
                      <Text style={styles.infoText}>
                        {new Date(doc.uploadDate).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.docFooter}>
                    <Text style={styles.fileSize}>{formatFileSize(doc.fileSize)}</Text>
                    <Text style={styles.caseId}>{doc.caseId}</Text>
                    <TouchableOpacity style={styles.downloadButton} activeOpacity={0.7} onPress={() => handleDownload(doc.filePath, doc.fileName)}>
                      <Download size={16} color="#1e3a8a" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            {filteredDocuments?.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No documents found</Text>
              </View>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 10,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700' as any,
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6b7280',
    fontWeight: '500' as any,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  docCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  docHeaderText: {
    flex: 1,
  },
  docFileName: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#111827',
  },
  docCategory: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  admissibleBadge: {
    backgroundColor: '#10b98115',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  admissibleText: {
    fontSize: 9,
    fontWeight: '700' as any,
    color: '#10b981',
  },
  docInfo: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
  },
  docFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileSize: {
    fontSize: 11,
    color: '#9ca3af',
  },
  caseId: {
    fontSize: 11,
    color: '#1e3a8a',
    fontWeight: '600' as any,
  },
  downloadButton: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
});
