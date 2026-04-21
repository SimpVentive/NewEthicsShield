import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Stack } from 'expo-router';
import { Award, Upload, Trash2, Eye, Save, ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { trpc } from '@/lib/trpc';

export default function CertificateSettingsScreen() {
  const [includeLogo, setIncludeLogo] = useState<boolean>(false);
  const [includeWpLogo, setIncludeWpLogo] = useState<boolean>(false);
  const [includeComLogo, setIncludeComLogo] = useState<boolean>(false);
  const [wplogoUrl, setWpLogoUrl] = useState<string>('');
  const [wplogoPreview, setWpLogoPreview] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [comlogoUrl, setComLogoUrl] = useState<string>('');
  const [comlogoPreview, setComLogoPreview] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('ETHICSSHIELD');
  const [signatoryName, setSignatoryName] = useState<string>('Venkat');
  const [signatoryTitle, setSignatoryTitle] = useState<string>('CHRO, ACME Enterprises');
  const [showPreview, setShowPreview] = useState<boolean>(false);

  const settingsQuery = trpc.learning.admin.getCertificateSettings.useQuery();
  const updateMutation = trpc.learning.admin.updateCertificateSettings.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Certificate settings saved successfully');
      settingsQuery.refetch();
    },
    onError: (err) => {
      console.error('[CertificateSettings] Save error:', err);
      Alert.alert('Error', 'Failed to save certificate settings');
    },
  });

  useEffect(() => {
    if (settingsQuery.data) {
      setIncludeLogo(settingsQuery.data.includeLogo);
      setIncludeWpLogo(settingsQuery.data.includeWpLogo);
      setIncludeComLogo(settingsQuery.data.includeComLogo);
      setLogoUrl(settingsQuery.data.logoUrl);
      setLogoPreview(settingsQuery.data.logoUrl);
      setWpLogoUrl(settingsQuery.data.logoWpUrl);
      setWpLogoPreview(settingsQuery.data.logoWpUrl);
      setComLogoUrl(settingsQuery.data.logoComUrl);
      setComLogoPreview(settingsQuery.data.logoComUrl);
      setCompanyName(settingsQuery.data.companyName);
      setSignatoryName(settingsQuery.data.signatoryName);
      setSignatoryTitle(settingsQuery.data.signatoryTitle);
    }
  }, [settingsQuery.data]);

  const handlePickWpLogo = async () => {
    try {
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e: any) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              setWpLogoPreview(dataUrl);
              setWpLogoUrl(dataUrl);
              console.log('[CertificateSettings] Logo selected (web)');
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        return;
      }

      const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permResult.granted) {
        Alert.alert('Permission Required', 'Please allow access to your photo library to upload a logo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setWpLogoPreview(asset.uri);
        setWpLogoUrl(asset.uri);
        console.log('[CertificateSettings] Logo selected (native):', asset.uri);
      }
    } catch (err) {
      console.error('[CertificateSettings] Logo pick error:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handlePickLogo = async () => {
    try {
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e: any) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              setLogoPreview(dataUrl);
              setLogoUrl(dataUrl);
              console.log('[CertificateSettings] Logo selected (web)');
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        return;
      }

      const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permResult.granted) {
        Alert.alert('Permission Required', 'Please allow access to your photo library to upload a logo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setLogoPreview(asset.uri);
        setLogoUrl(asset.uri);
        console.log('[CertificateSettings] Logo selected (native):', asset.uri);
      }
    } catch (err) {
      console.error('[CertificateSettings] Logo pick error:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handlePickComLogo = async () => {
    try {
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async (e: any) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result as string;
              setComLogoPreview(dataUrl);
              setComLogoUrl(dataUrl);
              console.log('[CertificateSettings] Logo selected (web)');
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
        return;
      }

      const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permResult.granted) {
        Alert.alert('Permission Required', 'Please allow access to your photo library to upload a logo.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setComLogoPreview(asset.uri);
        setComLogoUrl(asset.uri);
        console.log('[CertificateSettings] Logo selected (native):', asset.uri);
      }
    } catch (err) {
      console.error('[CertificateSettings] Logo pick error:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleRemoveWpLogo = () => {
    setWpLogoPreview('');
    setWpLogoUrl('');
    console.log('[CertificateSettings] Logo removed');
  };

  const handleRemoveLogo = () => {
    setLogoPreview('');
    setLogoUrl('');
    console.log('[CertificateSettings] Logo removed');
  };

  const handleRemoveComLogo = () => {
    setComLogoPreview('');
    setComLogoUrl('');
    console.log('[CertificateSettings] Logo removed');
  };

  const handleSave = () => {
    console.log('[CertificateSettings] Saving settings:', {
      includeLogo,
      includeWpLogo,
      includeComLogo,
      logoUrl,
      wplogoUrl,
      comlogoUrl,
      companyName,
      signatoryName,
      signatoryTitle,
    });
    updateMutation.mutate({
      includeLogo,
      includeWpLogo,
      includeComLogo,
      logoUrl,
      wplogoUrl,
      comlogoUrl,
      companyName,
      signatoryName,
      signatoryTitle,
    });
  };

  if (settingsQuery.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ title: 'Certificate Settings' }} />
        <ActivityIndicator size="large" color="#1e3a8a" />
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Certificate Settings' }} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerCard}>
          <View style={styles.headerIconWrap}>
            <Award size={28} color="#1e3a8a" />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Certificate Customization</Text>
            <Text style={styles.headerSubtitle}>
              Configure how certificates appear for employees
            </Text>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Great Place Logo</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <ImageIcon size={20} color="#374151" />
                <Text style={styles.switchText}>Include logo on certificate</Text>
              </View>
              <Switch
                value={includeWpLogo}
                onValueChange={setIncludeWpLogo}
                trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                thumbColor={includeWpLogo ? '#1e3a8a' : '#9ca3af'}
              />
            </View>

            {includeWpLogo && (
              <View style={styles.logoSection}>
                {wplogoPreview ? (
                  <View style={styles.logoPreviewContainer}>
                    <Image source={{ uri: wplogoPreview }} style={styles.logoImage} resizeMode="contain" />
                    <View style={styles.logoActions}>
                      <TouchableOpacity style={styles.logoActionBtn} onPress={handlePickWpLogo}>
                        <Upload size={16} color="#1e3a8a" />
                        <Text style={styles.logoActionText}>Change</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.logoActionBtn, styles.logoRemoveBtn]}
                        onPress={handleRemoveWpLogo}
                      >
                        <Trash2 size={16} color="#ef4444" />
                        <Text style={[styles.logoActionText, { color: '#ef4444' }]}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.uploadArea} onPress={handlePickWpLogo}>
                    <Upload size={32} color="#9ca3af" />
                    <Text style={styles.uploadText}>Tap to upload company logo</Text>
                    <Text style={styles.uploadHint}>PNG or JPG, recommended 200x200px</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.inputLabel}>Or enter logo URL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://example.com/logo.png"
                  placeholderTextColor="#9ca3af"
                  value={wplogoUrl}
                  onChangeText={(text) => {
                    setWpLogoUrl(text);
                    if (text.startsWith('http')) {
                      setWpLogoPreview(text);
                    }
                  }}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            )}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Logo</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <ImageIcon size={20} color="#374151" />
                <Text style={styles.switchText}>Include logo on certificate</Text>
              </View>
              <Switch
                value={includeLogo}
                onValueChange={setIncludeLogo}
                trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                thumbColor={includeLogo ? '#1e3a8a' : '#9ca3af'}
              />
            </View>

            {includeLogo && (
              <View style={styles.logoSection}>
                {logoPreview ? (
                  <View style={styles.logoPreviewContainer}>
                    <Image source={{ uri: logoPreview }} style={styles.logoImage} resizeMode="contain" />
                    <View style={styles.logoActions}>
                      <TouchableOpacity style={styles.logoActionBtn} onPress={handlePickLogo}>
                        <Upload size={16} color="#1e3a8a" />
                        <Text style={styles.logoActionText}>Change</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.logoActionBtn, styles.logoRemoveBtn]}
                        onPress={handleRemoveLogo}
                      >
                        <Trash2 size={16} color="#ef4444" />
                        <Text style={[styles.logoActionText, { color: '#ef4444' }]}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.uploadArea} onPress={handlePickLogo}>
                    <Upload size={32} color="#9ca3af" />
                    <Text style={styles.uploadText}>Tap to upload company logo</Text>
                    <Text style={styles.uploadHint}>PNG or JPG, recommended 200x200px</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.inputLabel}>Or enter logo URL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://example.com/logo.png"
                  placeholderTextColor="#9ca3af"
                  value={logoUrl}
                  onChangeText={(text) => {
                    setLogoUrl(text);
                    if (text.startsWith('http')) {
                      setLogoPreview(text);
                    }
                  }}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            )}
          </View>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Logo</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View style={styles.switchLabel}>
                <ImageIcon size={20} color="#374151" />
                <Text style={styles.switchText}>Include logo on certificate</Text>
              </View>
              <Switch
                value={includeComLogo}
                onValueChange={setIncludeComLogo}
                trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                thumbColor={includeComLogo ? '#1e3a8a' : '#9ca3af'}
              />
            </View>

            {includeComLogo && (
              <View style={styles.logoSection}>
                {comlogoPreview ? (
                  <View style={styles.logoPreviewContainer}>
                    <Image source={{ uri: comlogoPreview }} style={styles.logoImage} resizeMode="contain" />
                    <View style={styles.logoActions}>
                      <TouchableOpacity style={styles.logoActionBtn} onPress={handlePickComLogo}>
                        <Upload size={16} color="#1e3a8a" />
                        <Text style={styles.logoActionText}>Change</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.logoActionBtn, styles.logoRemoveBtn]}
                        onPress={handleRemoveComLogo}
                      >
                        <Trash2 size={16} color="#ef4444" />
                        <Text style={[styles.logoActionText, { color: '#ef4444' }]}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity style={styles.uploadArea} onPress={handlePickComLogo}>
                    <Upload size={32} color="#9ca3af" />
                    <Text style={styles.uploadText}>Tap to upload company logo</Text>
                    <Text style={styles.uploadHint}>PNG or JPG, recommended 200x200px</Text>
                  </TouchableOpacity>
                )}

                <Text style={styles.inputLabel}>Or enter logo URL</Text>
                <TextInput
                  style={styles.input}
                  placeholder="https://example.com/logo.png"
                  placeholderTextColor="#9ca3af"
                  value={comlogoUrl}
                  onChangeText={(text) => {
                    setComLogoUrl(text);
                    if (text.startsWith('http')) {
                      setComLogoPreview(text);
                    }
                  }}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Certificate Details</Text>
          <View style={styles.card}>
            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Company / Organization Name</Text>
              <TextInput
                style={styles.input}
                placeholder="ETHICSSHIELD"
                placeholderTextColor="#9ca3af"
                value={companyName}
                onChangeText={setCompanyName}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Signatory Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Name of person signing"
                placeholderTextColor="#9ca3af"
                value={signatoryName}
                onChangeText={setSignatoryName}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.inputLabel}>Signatory Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. CHRO, ACME Enterprises"
                placeholderTextColor="#9ca3af"
                value={signatoryTitle}
                onChangeText={setSignatoryTitle}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.previewToggle}
          onPress={() => setShowPreview(!showPreview)}
          activeOpacity={0.7}
        >
          <Eye size={18} color="#1e3a8a" />
          <Text style={styles.previewToggleText}>
            {showPreview ? 'Hide Preview' : 'Show Certificate Preview'}
          </Text>
        </TouchableOpacity>

        {showPreview && (
          <View style={styles.previewCard}>
            <View style={styles.mockCert}>
              <View style={styles.certHeader}>
                <View style={styles.logoRow}>
                {includeWpLogo && wplogoPreview ? (
                  <Image source={{ uri: wplogoPreview }} style={styles.certLogo} resizeMode="contain" />
                ) : null}
                {includeLogo && logoPreview ? (
                  <Image source={{ uri: logoPreview }} style={styles.certLogo} resizeMode="contain" />
                ) : null}
                {includeComLogo && comlogoPreview ? (
                  <Image source={{ uri: comlogoPreview }} style={styles.certLogo} resizeMode="contain" />
                ) : null}
                </View>
                <Text style={styles.certCompany}>{companyName || 'ETHICSSHIELD'}</Text>
                <View style={styles.certDivider} />
                <Text style={styles.certOfCompletion}>Certificate of Completion</Text>
              </View>
              <View style={styles.certBody}>
                <Text style={styles.certBodyText}>This is to certify that</Text>
                <Text style={styles.certName}>Employee Name</Text>
                <Text style={styles.certBodyText}>has successfully completed the</Text>
                <Text style={styles.certCourse}>Training Certification</Text>
                <Text style={styles.certBodyText}>
                  and demonstrated proficiency in workplace{"\n"}practices and scoring 100%
                </Text>
              </View>
              <View style={styles.certFooter}>
                <View style={styles.certSignature}>
                  <View style={styles.certSignatureLine} />
                  <Text style={styles.certSignatoryName}>{signatoryName || 'Venkat'}</Text>
                  <Text style={styles.certSignatoryTitle}>{signatoryTitle || 'CHRO, ACME Enterprises'}</Text>
                </View>
                <View style={styles.certDateBlock}>
                  <Text style={styles.certDateLabel}>Date:</Text>
                  <Text style={styles.certDateValue}>{new Date().toLocaleDateString()}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.saveButton, updateMutation.isPending && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={updateMutation.isPending}
          activeOpacity={0.7}
        >
          {updateMutation.isPending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Save size={20} color="#ffffff" />
          )}
          <Text style={styles.saveButtonText}>
            {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#6b7280',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  headerIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#111827',
    marginBottom: 10,
    marginLeft: 2,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  switchText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#374151',
  },
  logoSection: {
    marginTop: 16,
    gap: 14,
  },
  logoPreviewContainer: {
    alignItems: 'center',
    gap: 12,
  },
  logoImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
  },
  logoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  logoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    backgroundColor: '#eff6ff',
  },
  logoRemoveBtn: {
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  logoActionText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f9fafb',
  },
  uploadText: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: '#374151',
  },
  uploadHint: {
    fontSize: 12,
    color: '#9ca3af',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#f9fafb',
  },
  previewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginBottom: 12,
    backgroundColor: '#eff6ff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  previewToggleText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  previewCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  mockCert: {
    borderWidth: 2,
    borderColor: '#1e3a8a',
    borderRadius: 12,
    padding: 24,
    backgroundColor: '#ffffff',
  },
  certHeader: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginBottom: 8,
  },
  logoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between', // left, center, right
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  certLogo: {
    width: 64,
    height: 64,
    marginBottom: 6,
  },
  certCompany: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1e3a8a',
    letterSpacing: 3,
    textAlign: 'center' as const,
  },
  certDivider: {
    width: 50,
    height: 2,
    backgroundColor: '#1e3a8a',
    marginVertical: 4,
  },
  certOfCompletion: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center' as const,
  },
  certBody: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
  },
  certBodyText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center' as const,
    lineHeight: 18,
  },
  certName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#111827',
    borderBottomWidth: 2,
    borderBottomColor: '#1e3a8a',
    paddingBottom: 4,
    paddingHorizontal: 20,
    textAlign: 'center' as const,
    marginVertical: 4,
  },
  certCourse: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#1e3a8a',
    textAlign: 'center' as const,
    marginTop: 4,
  },
  certFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    marginTop: 8,
  },
  certSignature: {
    alignItems: 'center',
    gap: 3,
  },
  certSignatureLine: {
    width: 110,
    borderTopWidth: 1,
    borderTopColor: '#374151',
    marginBottom: 3,
  },
  certSignatoryName: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: '#111827',
  },
  certSignatoryTitle: {
    fontSize: 10,
    color: '#6b7280',
  },
  certDateBlock: {
    alignItems: 'flex-end',
    gap: 3,
  },
  certDateLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  certDateValue: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#111827',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1e3a8a',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: '#1e3a8a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#ffffff',
  },
});
