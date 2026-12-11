import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';

type Row = {
  trainingType: string;
  label: string;
  passThreshold: string;
  maxAttempts: string;
};

export default function QuizSettingsScreen() {
  const { theme } = useTheme();
  const [rows, setRows] = useState<Row[]>([]);
  const [dirty, setDirty] = useState(false);

  const rulesQuery = trpc.learning.admin.getQuizRules.useQuery();
  const updateMutation = trpc.learning.admin.updateQuizRules.useMutation({
    onSuccess: () => {
      setDirty(false);
      rulesQuery.refetch();
      Alert.alert('Saved', 'Quiz settings have been updated.');
    },
    onError: (err) => {
      Alert.alert('Could not save', err.message);
    },
  });

  // Load the saved rules into the form whenever they arrive from the server
  useEffect(() => {
    if (rulesQuery.data) {
      setRows(
        rulesQuery.data.rules.map((r) => ({
          trainingType: r.trainingType,
          label: r.label,
          passThreshold: String(r.passThreshold),
          maxAttempts: String(r.maxAttempts),
        }))
      );
      setDirty(false);
    }
  }, [rulesQuery.data]);

  const updateRow = (trainingType: string, field: 'passThreshold' | 'maxAttempts', value: string) => {
    const digitsOnly = value.replace(/[^0-9]/g, '');
    setRows((prev) =>
      prev.map((r) => (r.trainingType === trainingType ? { ...r, [field]: digitsOnly } : r))
    );
    setDirty(true);
  };

  // "Same for all": copy the first policy's values to every policy
  const applyToAll = () => {
    if (rows.length === 0) return;
    const first = rows[0];
    setRows((prev) =>
      prev.map((r) => ({ ...r, passThreshold: first.passThreshold, maxAttempts: first.maxAttempts }))
    );
    setDirty(true);
  };

  const save = () => {
    const rules: { trainingType: string; passThreshold: number; maxAttempts: number }[] = [];

    for (const r of rows) {
      const pass = Number(r.passThreshold);
      const attempts = Number(r.maxAttempts);
      if (r.passThreshold === '' || pass < 0 || pass > 100) {
        Alert.alert('Check the values', `${r.label}: pass % must be between 0 and 100.`);
        return;
      }
      if (r.maxAttempts === '' || attempts < 1 || attempts > 50) {
        Alert.alert('Check the values', `${r.label}: attempts must be between 1 and 50.`);
        return;
      }
      rules.push({ trainingType: r.trainingType, passThreshold: pass, maxAttempts: attempts });
    }

    updateMutation.mutate({ rules });
  };

  if (rulesQuery.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  if (rulesQuery.isError) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.destructive }}>{rulesQuery.error.message}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: 'Quiz Settings' }} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { color: theme.colors.mutedForeground }]}>
          Set the pass percentage and the number of attempts for each policy. Attempts default to 1.
        </Text>

        <TouchableOpacity
          style={[styles.sameButton, { borderColor: theme.colors.primary }]}
          onPress={applyToAll}
          accessibilityRole="button"
        >
          <Text style={[styles.sameButtonText, { color: theme.colors.primary }]}>
            Same for all policies
          </Text>
        </TouchableOpacity>

        {rows.map((row) => (
          <View
            key={row.trainingType}
            style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
          >
            <Text style={[styles.policyName, { color: theme.colors.foreground }]}>{row.label}</Text>

            <View style={styles.fieldRow}>
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.colors.mutedForeground }]}>Pass %</Text>
                <TextInput
                  value={row.passThreshold}
                  onChangeText={(v) => updateRow(row.trainingType, 'passThreshold', v)}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={[styles.input, { color: theme.colors.foreground, borderColor: theme.colors.border }]}
                  testID={`pass-${row.trainingType}`}
                />
              </View>
              <View style={styles.field}>
                <Text style={[styles.label, { color: theme.colors.mutedForeground }]}>Attempts allowed</Text>
                <TextInput
                  value={row.maxAttempts}
                  onChangeText={(v) => updateRow(row.trainingType, 'maxAttempts', v)}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[styles.input, { color: theme.colors.foreground, borderColor: theme.colors.border }]}
                  testID={`attempts-${row.trainingType}`}
                />
              </View>
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: theme.colors.primary },
            (!dirty || updateMutation.isPending) && { opacity: 0.5 },
          ]}
          onPress={save}
          disabled={!dirty || updateMutation.isPending}
          accessibilityRole="button"
        >
          <Text style={styles.saveButtonText}>
            {updateMutation.isPending ? 'Saving...' : 'Save changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  intro: {
    fontSize: fontSize.sm,
  },
  sameButton: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  sameButtonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  card: {
    borderWidth: 1,
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    gap: spacing.sm,
  },
  policyName: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold as any,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  field: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSize.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.base,
  },
  saveButton: {
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
});
