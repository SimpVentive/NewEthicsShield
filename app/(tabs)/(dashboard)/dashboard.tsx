import React from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar, FileText, Image, ChevronRight } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';

interface Complaint {
  id: string;
  date: string;
  type: string;
  evidence: string;
  status: 'pending' | 'investigating' | 'resolved' | 'closed';
}

export default function DashboardScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const complaints: Complaint[] = [
    {
      id: '1',
      date: '2025-10-15',
      type: 'Harassment/Discrimination',
      evidence: '2 files',
      status: 'investigating',
    },
    {
      id: '2',
      date: '2025-10-10',
      type: 'Safety Violations',
      evidence: '1 file',
      status: 'pending',
    },
  ];

  const getStatusColor = (status: Complaint['status']) => {
    switch (status) {
      case 'pending':
        return '#f59e0b';
      case 'investigating':
        return '#3b82f6';
      case 'resolved':
        return '#10b981';
      case 'closed':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: Complaint['status']) => {
    switch (status) {
      case 'pending':
        return t.complaint.pending;
      case 'investigating':
        return t.complaint.investigating;
      case 'resolved':
        return t.complaint.resolved;
      case 'closed':
        return t.complaint.closed;
      default:
        return status;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.foreground }]}>
            {t.dashboard.title}
          </Text>
          <Text style={[styles.count, { color: theme.colors.mutedForeground }]}>
            {complaints.length} {t.dashboard.complaints}
          </Text>
        </View>

        {complaints.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <FileText size={48} color={theme.colors.mutedForeground} />
            <Text
              style={[
                styles.emptyText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              {t.dashboard.noComplaints}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {complaints.map((complaint) => (
              <Pressable
                key={complaint.id}
                style={({ pressed }) => [
                  styles.card,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                testID={`complaint-${complaint.id}`}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(complaint.status) + '20' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(complaint.status) },
                      ]}
                    >
                      {getStatusLabel(complaint.status)}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={theme.colors.mutedForeground} />
                </View>

                <Text style={[styles.cardType, { color: theme.colors.cardForeground }]}>
                  {complaint.type}
                </Text>

                <View style={styles.cardFooter}>
                  <View style={styles.infoItem}>
                    <Calendar size={16} color={theme.colors.mutedForeground} />
                    <Text
                      style={[
                        styles.infoText,
                        { color: theme.colors.mutedForeground },
                      ]}
                    >
                      {complaint.date}
                    </Text>
                  </View>
                  <View style={styles.infoItem}>
                    <Image size={16} color={theme.colors.mutedForeground} />
                    <Text
                      style={[
                        styles.infoText,
                        { color: theme.colors.mutedForeground },
                      ]}
                    >
                      {complaint.evidence}
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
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
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  count: {
    fontSize: fontSize.sm,
  },
  emptyState: {
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  list: {
    gap: spacing.md,
  },
  card: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold as any,
    textTransform: 'uppercase' as any,
  },
  cardType: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
  },
  cardFooter: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoText: {
    fontSize: fontSize.sm,
  },
});
