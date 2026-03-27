import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  ChevronLeft,
  MapPin,
  Briefcase,
  Star,
  X,
  Upload,
  Filter,
  CheckCircle,
  AlertCircle,
  Award,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { trpc } from '@/lib/trpc';
import * as DocumentPicker from 'expo-document-picker';

type TrainerGender = 'female' | 'male' | 'other';
type TrainerStatus = 'active' | 'inactive' | 'suspended' | 'pending_verification';

interface Trainer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  gender: TrainerGender;
  city?: string;
  state?: string;
  organization_name?: string;
  designation?: string;
  experience_years: number;
  total_trainings_conducted: number;
  total_cases_handled: number;
  specializations?: string[];
  languages_known?: string[];
  average_rating: number;
  total_reviews: number;
  background_verified: boolean;
  is_available: boolean;
  status: TrainerStatus;
  bio?: string;
}

interface NewTrainer {
  name: string;
  email: string;
  phone: string;
  gender: TrainerGender;
  date_of_birth: string;
  city: string;
  state: string;
  pincode: string;
  organization_name: string;
  designation: string;
  qualification: string;
  certifications: string;
  experience_years: number;
  total_trainings_conducted: number;
  total_cases_handled: number;
  specializations: string;
  industries_served: string;
  languages_known: string;
  bio: string;
  linkedin_url: string;
}

interface BulkUploadTrainer {
  name: string;
  email: string;
  phone?: string;
  gender: TrainerGender;
  date_of_birth?: string;
  city?: string;
  state?: string;
  pincode?: string;
  organization_name?: string;
  designation?: string;
  qualification?: string;
  certifications?: string;
  experience_years?: number;
  total_trainings_conducted?: number;
  total_cases_handled?: number;
  specializations?: string;
  industries_served?: string;
  languages_known?: string;
  bio?: string;
  linkedin_url?: string;
}

interface Filters {
  gender?: TrainerGender;
  state?: string;
  minExperience?: number;
  minRating?: number;
  status?: TrainerStatus;
  isAvailable?: boolean;
}



export default function TrainersManagement() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const [bulkUploadData, setBulkUploadData] = useState<BulkUploadTrainer[]>([]);
  const [csvPreview, setCsvPreview] = useState<string>('');

  const [newTrainer, setNewTrainer] = useState<NewTrainer>({
    name: '',
    email: '',
    phone: '',
    gender: 'female',
    date_of_birth: '',
    city: '',
    state: '',
    pincode: '',
    organization_name: '',
    designation: '',
    qualification: '',
    certifications: '',
    experience_years: 0,
    total_trainings_conducted: 0,
    total_cases_handled: 0,
    specializations: '',
    industries_served: '',
    languages_known: '',
    bio: '',
    linkedin_url: '',
  });

  const trainersQuery = trpc.admin.trainers.list.useQuery({
    search: search || undefined,
    gender: filters.gender,
    state: filters.state,
    minExperience: filters.minExperience,
    minRating: filters.minRating,
    status: filters.status,
    isAvailable: filters.isAvailable,
    page: 1,
    limit: 100,
  });

  const createTrainerMutation = trpc.admin.trainers.create.useMutation({
    onSuccess: () => {
      Alert.alert('Success', 'Trainer added successfully');
      setShowCreateModal(false);
      resetNewTrainer();
      trainersQuery.refetch();
    },
    onError: (error) => {
      Alert.alert('Error', error.message);
    },
  });

  const bulkUploadMutation = trpc.admin.trainers.bulkUpload.useMutation({
    onSuccess: (data) => {
      Alert.alert(
        'Bulk Upload Complete',
        `Successfully uploaded: ${data.results.success}\nFailed: ${data.results.failed}${
          data.results.errors.length > 0
            ? `\n\nErrors:\n${data.results.errors.slice(0, 5).map(e => `${e.email}: ${e.error}`).join('\n')}`
            : ''
        }`
      );
      setShowBulkUploadModal(false);
      setBulkUploadData([]);
      setCsvPreview('');
      trainersQuery.refetch();
    },
    onError: (error) => {
      Alert.alert('Error', error.message);
    },
  });

  const resetNewTrainer = () => {
    setNewTrainer({
      name: '',
      email: '',
      phone: '',
      gender: 'female',
      date_of_birth: '',
      city: '',
      state: '',
      pincode: '',
      organization_name: '',
      designation: '',
      qualification: '',
      certifications: '',
      experience_years: 0,
      total_trainings_conducted: 0,
      total_cases_handled: 0,
      specializations: '',
      industries_served: '',
      languages_known: '',
      bio: '',
      linkedin_url: '',
    });
  };

  const handleCreateTrainer = () => {
    if (!newTrainer.name || !newTrainer.email) {
      Alert.alert('Error', 'Name and Email are required');
      return;
    }

    createTrainerMutation.mutate({
      name: newTrainer.name,
      email: newTrainer.email,
      phone: newTrainer.phone || undefined,
      gender: newTrainer.gender,
      date_of_birth: newTrainer.date_of_birth || undefined,
      city: newTrainer.city || undefined,
      state: newTrainer.state || undefined,
      pincode: newTrainer.pincode || undefined,
      organization_name: newTrainer.organization_name || undefined,
      designation: newTrainer.designation || undefined,
      qualification: newTrainer.qualification || undefined,
      certifications: newTrainer.certifications ? newTrainer.certifications.split(',').map(s => s.trim()) : undefined,
      experience_years: newTrainer.experience_years,
      total_trainings_conducted: newTrainer.total_trainings_conducted,
      total_cases_handled: newTrainer.total_cases_handled,
      specializations: newTrainer.specializations ? newTrainer.specializations.split(',').map(s => s.trim()) : undefined,
      industries_served: newTrainer.industries_served ? newTrainer.industries_served.split(',').map(s => s.trim()) : undefined,
      languages_known: newTrainer.languages_known ? newTrainer.languages_known.split(',').map(s => s.trim()) : undefined,
      bio: newTrainer.bio || undefined,
      linkedin_url: newTrainer.linkedin_url || undefined,
    });
  };

  const parseCSV = (csvText: string): BulkUploadTrainer[] => {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
    const trainers: BulkUploadTrainer[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const trainer: Record<string, unknown> = {};

      headers.forEach((header, index) => {
        const value = values[index] || '';
        
        if (header === 'gender') {
          const normalizedGender = value.toLowerCase();
          if (normalizedGender === 'female' || normalizedGender === 'f') {
            trainer.gender = 'female';
          } else if (normalizedGender === 'male' || normalizedGender === 'm') {
            trainer.gender = 'male';
          } else {
            trainer.gender = 'other';
          }
        } else if (['experience_years', 'total_trainings_conducted', 'total_cases_handled'].includes(header)) {
          trainer[header] = parseInt(value) || 0;
        } else {
          trainer[header] = value;
        }
      });

      if (trainer.name && trainer.email && trainer.gender) {
        trainers.push(trainer as unknown as BulkUploadTrainer);
      }
    }

    return trainers;
  };

  const handlePickCSV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'application/csv', '*/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      
      if (Platform.OS === 'web') {
        const response = await fetch(file.uri);
        const text = await response.text();
        const trainers = parseCSV(text);
        setBulkUploadData(trainers);
        setCsvPreview(text.split('\n').slice(0, 6).join('\n'));
      } else {
        Alert.alert('Info', 'CSV file selected. Click Upload to process.');
        setCsvPreview(`File: ${file.name}\nSize: ${file.size} bytes`);
      }
    } catch (error) {
      console.error('Error picking CSV:', error);
      Alert.alert('Error', 'Failed to read CSV file');
    }
  };

  const handleBulkUpload = () => {
    if (bulkUploadData.length === 0) {
      Alert.alert('Error', 'No valid trainer data to upload');
      return;
    }

    bulkUploadMutation.mutate({ trainers: bulkUploadData });
  };

  const handleManualCSVInput = (text: string) => {
    setCsvPreview(text);
    const trainers = parseCSV(text);
    setBulkUploadData(trainers);
  };

  const clearFilters = () => {
    setFilters({});
    setShowFilterModal(false);
  };

  const applyFilters = () => {
    setShowFilterModal(false);
    trainersQuery.refetch();
  };

  const trainers = (trainersQuery.data?.trainers || []) as unknown as Trainer[];
  const activeFiltersCount = Object.values(filters).filter(v => v !== undefined).length;

  const getStatusColor = (status: TrainerStatus) => {
    switch (status) {
      case 'active': return { bg: '#d1fae5', text: '#10b981' };
      case 'pending_verification': return { bg: '#fef3c7', text: '#f59e0b' };
      case 'inactive': return { bg: '#e5e7eb', text: '#6b7280' };
      case 'suspended': return { bg: '#fee2e2', text: '#ef4444' };
      default: return { bg: '#e5e7eb', text: '#6b7280' };
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={12}
          color={i <= rating ? '#f59e0b' : '#d1d5db'}
          fill={i <= rating ? '#f59e0b' : 'none'}
        />
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'POSH Trainers',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as const },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push('/(admin)/admin-dashboard' as any)} style={{ marginLeft: 16 }}>
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search trainers..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={18} color={activeFiltersCount > 0 ? '#ffffff' : '#1e3a8a'} />
            {!!activeFiltersCount && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => setShowBulkUploadModal(true)}
          >
            <Upload size={18} color="#ffffff" />
            <Text style={styles.uploadButtonText}>Bulk Upload</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Plus size={18} color="#ffffff" />
            <Text style={styles.createButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {trainersQuery.isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1e3a8a" />
            <Text style={styles.loadingText}>Loading trainers...</Text>
          </View>
        )}

        {trainersQuery.error && (
          <View style={styles.errorContainer}>
            <AlertCircle size={48} color="#ef4444" />
            <Text style={styles.errorText}>Error loading trainers</Text>
            <Text style={styles.errorSubtext}>{trainersQuery.error.message}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => trainersQuery.refetch()}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {!trainersQuery.isLoading && !trainersQuery.error && trainers.length === 0 && (
          <View style={styles.emptyContainer}>
            <Users size={48} color="#9ca3af" />
            <Text style={styles.emptyText}>No trainers found</Text>
            <Text style={styles.emptySubtext}>
              {search || activeFiltersCount > 0
                ? 'Try adjusting your search or filters'
                : 'Add trainers using the buttons above'}
            </Text>
          </View>
        )}

        {trainers.map((trainer) => {
          const statusColors = getStatusColor(trainer.status);
          return (
            <View key={trainer.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Users size={24} color="#1e3a8a" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{trainer.name}</Text>
                  <Text style={styles.cardSubtext}>
                    {trainer.organization_name || 'Independent Trainer'}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColors.bg }]}>
                  <Text style={[styles.statusText, { color: statusColors.text }]}>
                    {trainer.status.replace(/_/g, ' ')}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDetails}>
                <View style={styles.detailRow}>
                  <Mail size={14} color="#6b7280" />
                  <Text style={styles.detailText}>{trainer.email}</Text>
                </View>

                {!!trainer.phone && (
                  <View style={styles.detailRow}>
                    <Phone size={14} color="#6b7280" />
                    <Text style={styles.detailText}>{trainer.phone}</Text>
                  </View>
                )}

                {!!(trainer.city || trainer.state) && (
                  <View style={styles.detailRow}>
                    <MapPin size={14} color="#6b7280" />
                    <Text style={styles.detailText}>
                      {[trainer.city, trainer.state].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                )}

                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Briefcase size={14} color="#1e3a8a" />
                    <Text style={styles.statText}>{trainer.experience_years} yrs exp</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Award size={14} color="#1e3a8a" />
                    <Text style={styles.statText}>{trainer.total_trainings_conducted} trainings</Text>
                  </View>
                  <View style={styles.statItem}>
                    {renderStars(Math.round(trainer.average_rating))}
                    <Text style={styles.statText}>({trainer.total_reviews})</Text>
                  </View>
                </View>

                {!!(trainer.specializations && trainer.specializations.length > 0) && (
                  <View style={styles.tagsContainer}>
                    {trainer.specializations.slice(0, 3).map((spec, index) => (
                      <View key={index} style={styles.tag}>
                        <Text style={styles.tagText}>{spec}</Text>
                      </View>
                    ))}
                    {trainer.specializations.length > 3 ? (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>+{trainer.specializations.length - 3}</Text>
                      </View>
                    ) : null}
                  </View>
                )}

                <View style={styles.cardFooter}>
                  <View style={styles.footerBadges}>
                    {trainer.background_verified ? (
                      <View style={styles.verifiedBadge}>
                        <CheckCircle size={12} color="#10b981" />
                        <Text style={styles.verifiedText}>Verified</Text>
                      </View>
                    ) : null}
                    <View style={[
                      styles.availabilityBadge,
                      { backgroundColor: trainer.is_available ? '#d1fae5' : '#fee2e2' }
                    ]}>
                      <Text style={[
                        styles.availabilityText,
                        { color: trainer.is_available ? '#10b981' : '#ef4444' }
                      ]}>
                        {trainer.is_available ? 'Available' : 'Unavailable'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          );
        })}

        {!!trainersQuery.data?.pagination && (
          <View style={styles.paginationInfo}>
            <Text style={styles.paginationText}>
              Showing {trainers.length} of {trainersQuery.data.pagination.total} trainers
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create Trainer Modal */}
      <Modal visible={showCreateModal} animationType="slide" transparent onRequestClose={() => setShowCreateModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add POSH Trainer</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Basic Information</Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name*"
                value={newTrainer.name}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, name: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Email*"
                value={newTrainer.email}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Phone"
                value={newTrainer.phone}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, phone: text })}
                keyboardType="phone-pad"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Gender*</Text>
              <View style={styles.genderContainer}>
                {(['female', 'male', 'other'] as TrainerGender[]).map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderButton, newTrainer.gender === g && styles.genderButtonSelected]}
                    onPress={() => setNewTrainer({ ...newTrainer, gender: g })}
                  >
                    <Text style={[styles.genderButtonText, newTrainer.gender === g && styles.genderButtonTextSelected]}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="City"
                value={newTrainer.city}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, city: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="State"
                value={newTrainer.state}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, state: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Pincode"
                value={newTrainer.pincode}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, pincode: text })}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Professional Details</Text>
              <TextInput
                style={styles.input}
                placeholder="Organization Name"
                value={newTrainer.organization_name}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, organization_name: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Designation"
                value={newTrainer.designation}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, designation: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Qualification"
                value={newTrainer.qualification}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, qualification: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Certifications (comma separated)"
                value={newTrainer.certifications}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, certifications: text })}
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Experience</Text>
              <View style={styles.numberInputRow}>
                <View style={styles.numberInputContainer}>
                  <Text style={styles.numberInputLabel}>Years of Experience</Text>
                  <TextInput
                    style={styles.numberInput}
                    value={String(newTrainer.experience_years)}
                    onChangeText={(text) => setNewTrainer({ ...newTrainer, experience_years: parseInt(text) || 0 })}
                    keyboardType="numeric"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
                <View style={styles.numberInputContainer}>
                  <Text style={styles.numberInputLabel}>Trainings Conducted</Text>
                  <TextInput
                    style={styles.numberInput}
                    value={String(newTrainer.total_trainings_conducted)}
                    onChangeText={(text) => setNewTrainer({ ...newTrainer, total_trainings_conducted: parseInt(text) || 0 })}
                    keyboardType="numeric"
                    placeholderTextColor="#9ca3af"
                  />
                </View>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Specializations (comma separated)"
                value={newTrainer.specializations}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, specializations: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Industries Served (comma separated)"
                value={newTrainer.industries_served}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, industries_served: text })}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="Languages Known (comma separated)"
                value={newTrainer.languages_known}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, languages_known: text })}
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Additional Info</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Bio"
                value={newTrainer.bio}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, bio: text })}
                multiline
                numberOfLines={3}
                placeholderTextColor="#9ca3af"
              />
              <TextInput
                style={styles.input}
                placeholder="LinkedIn URL"
                value={newTrainer.linkedin_url}
                onChangeText={(text) => setNewTrainer({ ...newTrainer, linkedin_url: text })}
                autoCapitalize="none"
                placeholderTextColor="#9ca3af"
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCreateModal(false)}
                disabled={createTrainerMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitButton, createTrainerMutation.isPending && styles.submitButtonDisabled]}
                onPress={handleCreateTrainer}
                disabled={createTrainerMutation.isPending}
              >
                {createTrainerMutation.isPending ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.submitButtonText}>Add Trainer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bulk Upload Modal */}
      <Modal visible={showBulkUploadModal} animationType="slide" transparent onRequestClose={() => setShowBulkUploadModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bulk Upload Trainers</Text>
              <TouchableOpacity onPress={() => setShowBulkUploadModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.uploadInfoBox}>
                <Text style={styles.uploadInfoTitle}>CSV Format Required</Text>
                <Text style={styles.uploadInfoText}>
                  Your CSV file should have the following columns:
                </Text>
                <Text style={styles.csvColumns}>
                  name, email, phone, gender, city, state, organization_name, designation, experience_years, specializations, languages_known
                </Text>
                <Text style={styles.uploadInfoNote}>
                  * name, email, and gender are required fields
                </Text>
              </View>

              <TouchableOpacity style={styles.pickFileButton} onPress={handlePickCSV}>
                <Upload size={20} color="#1e3a8a" />
                <Text style={styles.pickFileButtonText}>Select CSV File</Text>
              </TouchableOpacity>

              <Text style={styles.sectionLabel}>Or paste CSV data directly:</Text>
              <TextInput
                style={[styles.input, styles.csvTextArea]}
                placeholder="name,email,phone,gender,city,state&#10;John Doe,john@example.com,9876543210,male,Mumbai,Maharashtra"
                value={csvPreview}
                onChangeText={handleManualCSVInput}
                multiline
                numberOfLines={8}
                placeholderTextColor="#9ca3af"
              />

              {bulkUploadData.length > 0 && (
                <View style={styles.previewBox}>
                  <Text style={styles.previewTitle}>
                    Preview: {bulkUploadData.length} trainers ready to upload
                  </Text>
                  {bulkUploadData.slice(0, 3).map((trainer, index) => (
                    <View key={index} style={styles.previewItem}>
                      <Text style={styles.previewName}>{trainer.name}</Text>
                      <Text style={styles.previewEmail}>{trainer.email}</Text>
                    </View>
                  ))}
                  {bulkUploadData.length > 3 && (
                    <Text style={styles.previewMore}>
                      +{bulkUploadData.length - 3} more trainers
                    </Text>
                  )}
                </View>
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowBulkUploadModal(false);
                  setBulkUploadData([]);
                  setCsvPreview('');
                }}
                disabled={bulkUploadMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (bulkUploadMutation.isPending || bulkUploadData.length === 0) && styles.submitButtonDisabled
                ]}
                onPress={handleBulkUpload}
                disabled={bulkUploadMutation.isPending || bulkUploadData.length === 0}
              >
                {bulkUploadMutation.isPending ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    Upload {bulkUploadData.length} Trainers
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal visible={showFilterModal} animationType="slide" transparent onRequestClose={() => setShowFilterModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Trainers</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <X size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionLabel}>Gender</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[styles.genderButton, !filters.gender && styles.genderButtonSelected]}
                  onPress={() => setFilters({ ...filters, gender: undefined })}
                >
                  <Text style={[styles.genderButtonText, !filters.gender && styles.genderButtonTextSelected]}>All</Text>
                </TouchableOpacity>
                {(['female', 'male', 'other'] as TrainerGender[]).map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderButton, filters.gender === g && styles.genderButtonSelected]}
                    onPress={() => setFilters({ ...filters, gender: g })}
                  >
                    <Text style={[styles.genderButtonText, filters.gender === g && styles.genderButtonTextSelected]}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>State</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter state name"
                value={filters.state || ''}
                onChangeText={(text) => setFilters({ ...filters, state: text || undefined })}
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Minimum Experience (Years)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 5"
                value={filters.minExperience?.toString() || ''}
                onChangeText={(text) => setFilters({ ...filters, minExperience: parseInt(text) || undefined })}
                keyboardType="numeric"
                placeholderTextColor="#9ca3af"
              />

              <Text style={styles.sectionLabel}>Minimum Rating</Text>
              <View style={styles.ratingContainer}>
                {[0, 1, 2, 3, 4, 5].map((rating) => (
                  <TouchableOpacity
                    key={rating}
                    style={[styles.ratingButton, filters.minRating === rating && styles.ratingButtonSelected]}
                    onPress={() => setFilters({ ...filters, minRating: rating === 0 ? undefined : rating })}
                  >
                    <Text style={[styles.ratingButtonText, filters.minRating === rating && styles.ratingButtonTextSelected]}>
                      {rating === 0 ? 'Any' : `${rating}+`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>Status</Text>
              <View style={styles.statusContainer}>
                <TouchableOpacity
                  style={[styles.statusButton, !filters.status && styles.statusButtonSelected]}
                  onPress={() => setFilters({ ...filters, status: undefined })}
                >
                  <Text style={[styles.statusButtonText, !filters.status && styles.statusButtonTextSelected]}>All</Text>
                </TouchableOpacity>
                {(['active', 'pending_verification', 'inactive'] as TrainerStatus[]).map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.statusButton, filters.status === s && styles.statusButtonSelected]}
                    onPress={() => setFilters({ ...filters, status: s })}
                  >
                    <Text style={[styles.statusButtonText, filters.status === s && styles.statusButtonTextSelected]}>
                      {s.replace(/_/g, ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.sectionLabel}>Availability</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[styles.genderButton, filters.isAvailable === undefined && styles.genderButtonSelected]}
                  onPress={() => setFilters({ ...filters, isAvailable: undefined })}
                >
                  <Text style={[styles.genderButtonText, filters.isAvailable === undefined && styles.genderButtonTextSelected]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, filters.isAvailable === true && styles.genderButtonSelected]}
                  onPress={() => setFilters({ ...filters, isAvailable: true })}
                >
                  <Text style={[styles.genderButtonText, filters.isAvailable === true && styles.genderButtonTextSelected]}>Available</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, filters.isAvailable === false && styles.genderButtonSelected]}
                  onPress={() => setFilters({ ...filters, isAvailable: false })}
                >
                  <Text style={[styles.genderButtonText, filters.isAvailable === false && styles.genderButtonTextSelected]}>Unavailable</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={clearFilters}>
                <Text style={styles.cancelButtonText}>Clear All</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={applyFilters}>
                <Text style={styles.submitButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: '#1f2937',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    backgroundColor: '#ffffff',
  },
  filterButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  filterBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600' as const,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 6,
  },
  uploadButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 6,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#6b7280',
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#ef4444',
  },
  errorSubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '600' as const,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#1e3a8a',
    marginBottom: 2,
  },
  cardSubtext: {
    fontSize: 13,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize',
  },
  cardDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6b7280',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#1e3a8a',
    fontWeight: '500' as const,
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tag: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    color: '#3730a3',
    fontWeight: '500' as const,
  },
  cardFooter: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  footerBadges: {
    flexDirection: 'row',
    gap: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedText: {
    fontSize: 11,
    color: '#10b981',
    fontWeight: '500' as const,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  availabilityText: {
    fontSize: 11,
    fontWeight: '500' as const,
  },
  paginationInfo: {
    padding: 16,
    alignItems: 'center',
  },
  paginationText: {
    fontSize: 13,
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1e3a8a',
  },
  modalScroll: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e3a8a',
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1f2937',
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  csvTextArea: {
    height: 150,
    paddingTop: 12,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  genderButtonSelected: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  genderButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500' as const,
  },
  genderButtonTextSelected: {
    color: '#ffffff',
  },
  numberInputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  numberInputContainer: {
    flex: 1,
  },
  numberInputLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  numberInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1f2937',
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#6b7280',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1e3a8a',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: '#ffffff',
  },
  uploadInfoBox: {
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  uploadInfoTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#0369a1',
    marginBottom: 8,
  },
  uploadInfoText: {
    fontSize: 13,
    color: '#0369a1',
    marginBottom: 8,
  },
  csvColumns: {
    fontSize: 11,
    color: '#0369a1',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    backgroundColor: '#e0f2fe',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  uploadInfoNote: {
    fontSize: 11,
    color: '#0369a1',
    fontStyle: 'italic',
  },
  pickFileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    paddingVertical: 14,
    gap: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#93c5fd',
    borderStyle: 'dashed',
  },
  pickFileButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#1e3a8a',
  },
  previewBox: {
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#15803d',
    marginBottom: 12,
  },
  previewItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#bbf7d0',
  },
  previewName: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: '#1f2937',
  },
  previewEmail: {
    fontSize: 12,
    color: '#6b7280',
  },
  previewMore: {
    fontSize: 12,
    color: '#15803d',
    fontStyle: 'italic',
    marginTop: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  ratingButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  ratingButtonSelected: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  ratingButtonText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500' as const,
  },
  ratingButtonTextSelected: {
    color: '#ffffff',
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statusButtonSelected: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  statusButtonText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500' as const,
    textTransform: 'capitalize',
  },
  statusButtonTextSelected: {
    color: '#ffffff',
  },
});
