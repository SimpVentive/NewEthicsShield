import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable, Alert,Platform } from 'react-native';
import SpeechRecognition from 'expo-speech-recognition';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint } from '@/contexts/ComplaintContext';
import { useAuth } from '@/hooks/auth-store';
import { Calendar, CheckSquare, Square, Mic } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { set } from 'zod';

export default function ComplaintDetailsScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { updateDetails, updateSeverity, formData } = useComplaint();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [title, setTitle] = useState(formData.title);
  const [description, setDescription] = useState(formData.description);
  const [location, setLocation] = useState(formData.location);
  const [projectlocation, setProjectlocation] = useState(formData.projectlocation);
  const [date, setDate] = useState(formData.date);
  const [time, setTime] = useState(formData.time);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const PROJECT_LOCATIONS = ['Head Office', 'Project Alpha', 'Project Beta', 'Project Gamma', 'Site Factory', 'Other'];

  const [isAnonymous, setIsAnonymous] = useState(formData.isAnonymous);
  const [userName, setUserName] = useState(formData.userName);
  const [personInvolved, setPersonInvolved] = useState(formData.personInvolved);
  const [employeeId, setEmployeeId] = useState('');
  const [email, setEmail] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  //const [projectLocation, setProjectLocation] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | null>(formData.severity);

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const handleContinue = () => {
    console.log('Report details:', { title, description, location, projectlocation, date, time, isAnonymous, userName, personInvolved, severity });
    updateDetails(title, description, location, projectlocation, date, time, isAnonymous, userName, personInvolved);
    if (formData.reportType === 'safety' && severity) {
      updateSeverity(severity);
    }
    router.push(formData.reportType === 'complaint' ? '/people' as any : '/people' as any);
  };



  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      const dateString = selectedDate.toISOString().split('T')[0];
      setDate(dateString);
      if (Platform.OS === 'ios') {
        setShowDatePicker(false);
      }
    }
  };

  const setAnonymous = (value?: boolean) => {
    const next = value ?? !isAnonymous;
    setIsAnonymous(next);
    if (isAnonymous && !next) {
      if (user?.user_type === 'employee') {
        setEmployeeId(user.employee_number || '');
        setEmail(user.email || '');
        setEmployeeName(user.name || '');
        setUserName(user.name || '');
      } else {
        setUserName('');
        setEmployeeId('');
        setEmail('');
        setEmployeeName('');
      }
    }
  };
  const formatDate = (dateString: string) => {
    if (!dateString) return 'Select date';
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const isFormValid = (() => {
    const basicValid = title.trim() !== '' && description.trim() !== '' && location.trim() !== '' && projectlocation.trim() !== '' && date !== '';
    if (formData.reportType === 'complaint') {
      if (isAnonymous) {
        return basicValid;
      } else if (user?.user_type === 'employee') {
        return basicValid && employeeId.trim() !== '' && email.trim() !== '' && employeeName.trim() !== '';
      } else {
        return basicValid && userName.trim() !== '';
      }
    } else {
      return basicValid && time !== '' && severity !== null;
    }
  })();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Breadcrumbs steps={breadcrumbSteps} currentStep={1} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          {formData.reportType === 'complaint' ? 'Complaint Details' : 'Safety Report Details'}
        </Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              {t.report.title} *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.foreground,
                },
              ]}
              placeholder={t.report.titlePlaceholder}
              placeholderTextColor={theme.colors.mutedForeground}
              value={title}
              onChangeText={setTitle}
              testID="title-input"
            />
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.colors.foreground }]}>
                {t.report.description} *
              </Text>
              <Pressable
                style={styles.voiceButton}
                onPress={async () => {

                  try {

                    // ================= WEB =================
                    if (Platform.OS === 'web') {

                      const SpeechRecognitionAPI =
                        (window as any).SpeechRecognition ||
                        (window as any).webkitSpeechRecognition;

                      if (!SpeechRecognitionAPI) {

                        Alert.alert(
                          'Unsupported',
                          'Speech recognition not supported'
                        );

                        return;
                      }

                      const recognition =
                        new SpeechRecognitionAPI();

                      recognition.lang = 'en-US';
                      recognition.interimResults = false;
                      recognition.continuous = false;

                      setIsListening(true);

                      recognition.onresult = (event: any) => {

                        const spokenText =
                          event.results[0][0].transcript;

                        setDescription(prev =>
                          `${prev} ${spokenText}`.trim()
                        );
                      };

                      recognition.onerror = () => {
                        setIsListening(false);
                      };

                      recognition.onend = () => {
                        setIsListening(false);
                      };

                      recognition.start();

                      return;
                    }

                    // ================= MOBILE =================

const SpeechRecognition =
  await import('expo-speech-recognition');

const {
  ExpoSpeechRecognitionModule
} = SpeechRecognition;

// Request permission
const permission =
  await ExpoSpeechRecognitionModule.requestPermissionsAsync();

console.log(permission);

setIsListening(true);

// Result listener
const resultListener =
  ExpoSpeechRecognitionModule.addListener(
    'result',
    (event: any) => {

      //console.log('RESULT:', event);

      const spokenText =
        event.results?.[0]?.transcript ||
        event.transcript ||
        '';

      if (spokenText) {

        setDescription(prev =>
          `${prev} ${spokenText}`.trim()
        );
      }
    }
  );

// Error listener
const errorListener =
  ExpoSpeechRecognitionModule.addListener(
    'error',
    (event: any) => {

      //console.log('ERROR:', event);

      Alert.alert(
        'Speech Error',
        JSON.stringify(event)
      );

      setIsListening(false);
    }
  );

// End listener
const endListener =
  ExpoSpeechRecognitionModule.addListener(
    'end',
    () => {

      //console.log('Speech ended');

      setIsListening(false);

      resultListener.remove();
      errorListener.remove();
      endListener.remove();
    }
  );

// Start recognition
ExpoSpeechRecognitionModule.start({
  lang: 'en-IN',
  interimResults: true,
  continuous: false
});

                  } catch (error) {

                    console.log(error);

                    Alert.alert(
                      'Speech Error',
                      JSON.stringify(error)
                    );

                    setIsListening(false);
                  }
                }}
              >
                <Mic size={20} color={isListening ? theme.colors.success : theme.colors.primary} />
                <Text style={[styles.voiceText, { color: theme.colors.primary }]}>Voice</Text>
              </Pressable>
            </View>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.foreground,
                },
              ]}
              placeholder={t.report.descriptionPlaceholder}
              placeholderTextColor={theme.colors.mutedForeground}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              testID="description-input"
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              {t.report.location} *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.foreground,
                },
              ]}
              placeholder={t.report.locationPlaceholder}
              placeholderTextColor={theme.colors.mutedForeground}
              value={location}
              onChangeText={setLocation}
              testID="location-input"
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              {t.report.projectlocation} *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.foreground,
                },
              ]}
              placeholder={t.report.projectlocation}
              placeholderTextColor={theme.colors.mutedForeground}
              value={projectlocation}
              onChangeText={setProjectlocation}
              testID="projectlocation-input"
            />
          </View>

          {/* <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              Project Location *
            </Text>

            <View
              style={[
                styles.pickerWrapper,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Picker
                selectedValue={projectLocation || ''}
                onValueChange={(value) => setProjectLocation(value)}
                dropdownIconColor={theme.colors.mutedForeground}
                style={[
                  styles.picker,
                  { color: theme.colors.foreground }
                ]}
                testID="project-location-dropdown"
              >
                <Picker.Item
                  label="Select project location"
                  value=""
                  color="#9CA3AF" // placeholder color
                />

                {PROJECT_LOCATIONS.map((location, index) => (
                  <Picker.Item
                    key={index}
                    label={location}
                    value={location}
                  />
                ))}
              </Picker>
            </View>
          </View> */}

          {/* <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              Project Location *
            </Text>
            <Pressable
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  color: theme.colors.foreground,
                  justifyContent: 'center',
                },
              ]}
              onPress={() => {
                // simple dropdown behavior
                const nextIndex = (PROJECT_LOCATIONS.indexOf(projectLocation) + 1) % PROJECT_LOCATIONS.length;
                setProjectLocation(PROJECT_LOCATIONS[nextIndex]);
              }}
              testID="project-location-dropdown"
            >
              <Text style={[{ color: projectLocation ? theme.colors.foreground : theme.colors.mutedForeground }]}>
                {projectLocation || 'Select project location'}
              </Text>
            </Pressable>
          </View> */}

          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.colors.foreground }]}>
              {t.report.date} *
            </Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                style={{
                  width: '100%',
                  padding: 10,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.card,
                  color: theme.colors.foreground,
                }}
              />
            ) : (
              <>
                <Pressable
                  onPress={() => setShowDatePicker(true)}
                  style={({ pressed }) => [
                    styles.input,
                    styles.dateButton,
                    {
                      backgroundColor: theme.colors.card,
                      borderColor: theme.colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dateText,
                      { color: date ? theme.colors.foreground : theme.colors.mutedForeground },
                    ]}
                  >
                    {formatDate(date)}
                  </Text>
                  <Calendar size={20} color={theme.colors.mutedForeground} />
                </Pressable>

                {showDatePicker && (
                  <DateTimePicker
                    value={date ? new Date(date) : new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                  />
                )}
              </>
            )}
          </View>

          {formData.reportType === 'safety' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.colors.foreground }]}>
                {t.report.time} *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                    color: theme.colors.foreground,
                  },
                ]}
                placeholder="HH:MM (e.g., 14:30)"
                placeholderTextColor={theme.colors.mutedForeground}
                value={time}
                onChangeText={setTime}
                testID="time-input"
              />
            </View>
          )}

          {/*formData.reportType === 'safety' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.colors.foreground }]}>
                Name of Person Involved (Optional)
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                    color: theme.colors.foreground,
                  },
                ]}
                placeholder="Enter name if applicable"
                placeholderTextColor={theme.colors.mutedForeground}
                value={personInvolved}
                onChangeText={setPersonInvolved}
                testID="person-involved-input"
              />
            </View>
          )*/}

          {formData.reportType === 'safety' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.colors.foreground }]}>
                {t.report.severity} *
              </Text>
              <View style={styles.severityButtons}>
                <Pressable
                  style={({ pressed }) => [
                    styles.severityButton,
                    {
                      backgroundColor: severity === 'low' ? '#22c55e' + '20' : theme.colors.card,
                      borderColor: severity === 'low' ? '#22c55e' : theme.colors.border,
                      borderWidth: severity === 'low' ? 2 : 1,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => setSeverity('low')}
                  testID="severity-low"
                >
                  <Text
                    style={[
                      styles.severityText,
                      {
                        color: severity === 'low' ? '#22c55e' : theme.colors.foreground,
                        fontWeight: severity === 'low' ? '600' : '400',
                      } as any,
                    ]}
                  >
                    {t.report.low}
                  </Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.severityButton,
                    {
                      backgroundColor: severity === 'medium' ? '#f59e0b' + '20' : theme.colors.card,
                      borderColor: severity === 'medium' ? '#f59e0b' : theme.colors.border,
                      borderWidth: severity === 'medium' ? 2 : 1,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => setSeverity('medium')}
                  testID="severity-medium"
                >
                  <Text
                    style={[
                      styles.severityText,
                      {
                        color: severity === 'medium' ? '#f59e0b' : theme.colors.foreground,
                        fontWeight: severity === 'medium' ? '600' : '400',
                      } as any,
                    ]}
                  >
                    {t.report.medium}
                  </Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [
                    styles.severityButton,
                    {
                      backgroundColor: severity === 'high' ? '#ef4444' + '20' : theme.colors.card,
                      borderColor: severity === 'high' ? '#ef4444' : theme.colors.border,
                      borderWidth: severity === 'high' ? 2 : 1,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                  onPress={() => setSeverity('high')}
                  testID="severity-high"
                >
                  <Text
                    style={[
                      styles.severityText,
                      {
                        color: severity === 'high' ? '#ef4444' : theme.colors.foreground,
                        fontWeight: severity === 'high' ? '600' : '400',
                      } as any,
                    ]}
                  >
                    {t.report.high}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* {formData.reportType === 'complaint' && (
            <View style={styles.field}>
              <Pressable
                onPress={() => setAnonymous()}
                style={styles.checkboxContainer}
                testID="anonymous-checkbox"
              >
                {isAnonymous ? (
                  <CheckSquare size={24} color={theme.colors.primary} />
                ) : (
                  <Square size={24} color={theme.colors.mutedForeground} />
                )}
                <Text style={[styles.checkboxLabel, { color: theme.colors.foreground }]}>
                  {t.report.postedAnonymously} (Recommended)
                </Text>
              </Pressable>
            </View>
          )} */}

          {formData.reportType === 'complaint' && (
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.colors.foreground }]}>
                {t.report.postedAnonymously}
              </Text>

              <View style={styles.radioGroup}>
                
                {/* YES */}
                <Pressable
                  style={styles.radioContainer}
                  onPress={() => setAnonymous(true)}
                  testID="anonymous-yes"
                >
                  <View style={[
                    styles.radioOuter,
                    { borderColor: isAnonymous ? theme.colors.primary : theme.colors.mutedForeground }
                  ]}>
                    {isAnonymous && (
                      <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
                    )}
                  </View>
                  <Text style={[styles.radioLabel, { color: theme.colors.foreground }]}>
                    Yes (Recommended)
                  </Text>
                </Pressable>

                {/* NO */}
                <Pressable
                  style={styles.radioContainer}
                  onPress={() => setAnonymous(false)}
                  testID="anonymous-no"
                >
                  <View style={[
                    styles.radioOuter,
                    { borderColor: !isAnonymous ? theme.colors.primary : theme.colors.mutedForeground }
                  ]}>
                    {!isAnonymous && (
                      <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
                    )}
                  </View>
                  <Text style={[styles.radioLabel, { color: theme.colors.foreground }]}>
                    No
                  </Text>
                </Pressable>

              </View>
            </View>
          )}

          {formData.reportType === 'complaint' && !isAnonymous && (
            <>
              {user?.user_type === 'employee' ? (
                <>
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.foreground }]}>
                      {t.report.employeeId} *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.colors.card,
                          borderColor: theme.colors.border,
                          color: theme.colors.foreground,
                        },
                      ]}
                      placeholder={t.report.employeeIdPlaceholder}
                      placeholderTextColor={theme.colors.mutedForeground}
                      value={employeeId}
                      onChangeText={setEmployeeId}
                      testID="employee-id-input"
                      readOnly
                    />
                  </View>

                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.foreground }]}>
                      {t.report.email} *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.colors.card,
                          borderColor: theme.colors.border,
                          color: theme.colors.foreground,
                        },
                      ]}
                      placeholder={t.report.emailPlaceholder}
                      placeholderTextColor={theme.colors.mutedForeground}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      testID="email-input"
                      readOnly
                    />
                  </View>

                  <View style={styles.field}>
                    <Text style={[styles.label, { color: theme.colors.foreground }]}>
                      {t.report.employeeName} *
                    </Text>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.colors.card,
                          borderColor: theme.colors.border,
                          color: theme.colors.foreground,
                        },
                      ]}
                      placeholder={t.report.employeeNamePlaceholder}
                      placeholderTextColor={theme.colors.mutedForeground}
                      value={employeeName}
                      onChangeText={setEmployeeName}
                      testID="employee-name-input"
                      readOnly
                    />
                  </View>

                  <View
                    style={[
                      styles.warningBox,
                      {
                        backgroundColor: '#f59e0b' + '10',
                        borderColor: '#f59e0b',
                      },
                    ]}
                  >
                    <Text style={[styles.warningText, { color: '#f59e0b' }]}>
                      {t.report.postingWithEmployeeId}: {employeeId || `(${t.report.pleaseenterdetails})`}
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.colors.foreground }]}>
                    {t.report.yourName} *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.card,
                        borderColor: theme.colors.border,
                        color: theme.colors.foreground,
                      },
                    ]}
                    placeholder={t.report.yourNamePlaceholder}
                    placeholderTextColor={theme.colors.mutedForeground}
                    value={userName}
                    onChangeText={setUserName}
                    testID="user-name-input"
                  />
                  <View
                    style={[
                      styles.warningBox,
                      {
                        backgroundColor: '#f59e0b' + '10',
                        borderColor: '#f59e0b',
                      },
                    ]}
                  >
                    <Text style={[styles.warningText, { color: '#f59e0b' }]}>
                      {t.report.postingWithYourName}: {userName || `(${t.report.pleaseenterdetails})`}
                    </Text>
                  </View>
                </View>
              )}
            </>
          )}
        </View>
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
          disabled={!isFormValid}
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
    marginBottom: spacing.lg,
  },
  form: {
    gap: spacing.lg,
  },
  field: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  voiceText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  label: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  input: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    fontSize: fontSize.base,
  },
  textArea: {
    minHeight: 120,
    paddingTop: spacing.sm,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerWrapper: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  dateText: {
    fontSize: fontSize.base,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  checkboxLabel: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
  },
  radioGroup: {
  flexDirection: 'row',
  gap: 20,
  marginTop: 8,
},

radioContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
},

radioOuter: {
  width: 20,
  height: 20,
  borderRadius: 10,
  borderWidth: 2,
  alignItems: 'center',
  justifyContent: 'center',
},

radioInner: {
  width: 10,
  height: 10,
  borderRadius: 5,
},

radioLabel: {
  fontSize: 14,
},
  warningBox: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginTop: spacing.xs,
  },
  warningText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    fontWeight: fontWeight.medium as any,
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
  severityButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  severityButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  severityText: {
    fontSize: fontSize.base,
  },
});
