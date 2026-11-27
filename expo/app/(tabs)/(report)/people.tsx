import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Plus, X } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useComplaint, ComplaintPerson } from '@/contexts/ComplaintContext';
import { useAuth } from '@/hooks/auth-store';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs, BreadcrumbStep } from '@/components/ui/Breadcrumbs';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';



export default function PeopleInvolvedScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { updatePeople, formData } = useComplaint();
  const { user } = useAuth();
  // Employee reporters must give the employee number of each person they report
  const reporterIsEmployee = user?.user_type === 'employee';
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [people, setPeople] = useState<ComplaintPerson[]>(
    formData.people.length > 0
      ? formData.people
      : [{ id: '1', name: '', department: '', designation: '', location: '', employeeId: '' }]
  );

  const breadcrumbSteps: BreadcrumbStep[] = [
    { id: 'type', label: t.report.step1, icon: 'file' },
    { id: 'details', label: t.report.step2, icon: 'details' },
    { id: 'people', label: t.report.step3, icon: 'users' },
    { id: 'evidence', label: t.report.step4, icon: 'paperclip' },
    { id: 'review', label: t.report.step5, icon: 'check' },
  ];

  const handleAddPerson = () => {
    setPeople([...people, { id: Date.now().toString(), name: '', department: '', designation: '', location: '', employeeId: '' }]);
  };

  const handleRemovePerson = (id: string) => {
    if (people.length > 1) {
      setPeople(people.filter((p) => p.id !== id));
    }
  };

  const handleUpdatePerson = (id: string, field: keyof Omit<ComplaintPerson, 'id'>, value: string) => {
    setPeople(people.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleContinue = () => {
    console.log('People involved:', people);
    updatePeople(people);
    router.push('/evidence' as any);
  };

  // Digits only, 1 to 999999. The backend stores it as EMP + 6 digits (20 becomes EMP000020).
  const isEmployeeIdValid = (value: string | undefined) => /^[1-9]\d{0,5}$/.test((value ?? '').trim());

  const isFormValid = people.every(p =>
    p.name.trim() !== '' &&
    p.location.trim() !== '' &&
    (!reporterIsEmployee || isEmployeeIdValid(p.employeeId))
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Breadcrumbs steps={breadcrumbSteps} currentStep={2} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.colors.foreground }]}>
          {t.report.peopleInvolved}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
          {t.report.peopleInvolvedDesc}
        </Text>

        <View style={styles.peopleList}>
          {people.map((person, index) => (
            <View
              key={person.id}
              style={[
                styles.personCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <View style={styles.personHeader}>
                <Text style={[styles.personNumber, { color: theme.colors.foreground }]}>
                  {t.report.person} {index + 1}
                </Text>
                {people.length > 1 && (
                  <Pressable
                    onPress={() => handleRemovePerson(person.id)}
                    style={({ pressed }) => [
                      styles.removeButton,
                      { opacity: pressed ? 0.5 : 1 },
                    ]}
                    testID={`remove-person-${person.id}`}
                  >
                    <X size={20} color="#ef4444" />
                  </Pressable>
                )}
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.colors.foreground }]}>
                  {t.report.name} *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.foreground,
                    },
                  ]}
                  placeholder={t.report.namePlaceholder }
                  placeholderTextColor={theme.colors.mutedForeground}
                  value={person.name}
                  onChangeText={(value) => handleUpdatePerson(person.id, 'name', value)}
                  testID={`name-input-${person.id}`}
                  autoCapitalize="words"
                />
              </View>

              {reporterIsEmployee && (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: theme.colors.foreground }]}>
                    {t.report.employeeId} *
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.foreground,
                      },
                    ]}
                    placeholder="Enter employee number"
                    placeholderTextColor={theme.colors.mutedForeground}
                    value={person.employeeId}
                    onChangeText={(value) => handleUpdatePerson(person.id, 'employeeId', value.replace(/\D/g, ''))}
                    keyboardType="number-pad"
                    maxLength={6}
                    testID={`employee-id-input-${person.id}`}
                  />
                  {person.employeeId !== '' && !isEmployeeIdValid(person.employeeId) && (
                    <Text style={styles.errorText}>Enter a number from 1 to 999999</Text>
                  )}
                </View>
              )}

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.colors.foreground }]}>
                  {t.report.department}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.foreground,
                    },
                  ]}
                  placeholder={t.report.departmentPlaceholder}
                  placeholderTextColor={theme.colors.mutedForeground}
                  value={person.department}
                  onChangeText={(value) => handleUpdatePerson(person.id, 'department', value)}
                  testID={`department-input-${person.id}`}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.colors.foreground }]}>
                  {t.report.designation}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.foreground,
                    },
                  ]}
                  placeholder={t.report.designationPlaceholder}
                  placeholderTextColor={theme.colors.mutedForeground}
                  value={person.designation}
                  onChangeText={(value) => handleUpdatePerson(person.id, 'designation', value)}
                  testID={`designation-input-${person.id}`}
                  autoCapitalize="words"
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
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.foreground,
                    },
                  ]}
                  placeholder={t.report.locationPlaceholder}
                  placeholderTextColor={theme.colors.mutedForeground}
                  value={person.location}
                  onChangeText={(value) => handleUpdatePerson(person.id, 'location', value)}
                  testID={`location-input-${person.id}`}
                  autoCapitalize="words"
                />
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={handleAddPerson}
          style={({ pressed }) => [
            styles.addButton,
            {
              borderColor: theme.colors.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
          testID="add-person-button"
        >
          <Plus size={20} color="#1e3a8a" />
          <Text style={styles.addButtonText}>{t.report.addAnotherPerson}</Text>
        </Pressable>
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
  errorText: {
    color: '#ef4444',
    fontSize: fontSize.sm,
    marginTop: spacing.sm,
  },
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
  },
  peopleList: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  personCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  personHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  personNumber: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  removeButton: {
    padding: spacing.xs,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  input: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    fontSize: fontSize.base,
    minHeight: 44,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderStyle: 'dashed' as const,
  },
  addButtonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
    color: '#1e3a8a',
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
