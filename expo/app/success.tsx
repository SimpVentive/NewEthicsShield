import React, { useState, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View, Switch, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, Mail, Phone, Copy, Download, Send, ExternalLink } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';

export default function SuccessScreen() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { complaintId } = useLocalSearchParams<{ complaintId: string }>();

  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ id: string; text: string; sender: string; timestamp: string }[]>([]);

  const referenceNumber = complaintId || `ES-${Date.now().toString().slice(-8)}`;

  const updatePreferencesMutation = trpc.complaints.updatePreferences.useMutation({
    onSuccess: () => {
      console.log('Preferences updated successfully');
      if (Platform.OS !== 'web') {
        Alert.alert(t.success.preferences.saved);
      }
    },
    onError: (error) => {
      console.error('Failed to update preferences:', error);
      Alert.alert('Error', 'Failed to update preferences');
    },
  });

  const sendMessageMutation = trpc.complaints.sendMessage.useMutation({
    onSuccess: (data: { message: { id: string; text: string; sender: string; timestamp: string } }) => {
      console.log('Message sent successfully');
      setMessages(prev => [...prev, data.message]);
      setMessage('');
    },
    onError: (error) => {
      console.error('Failed to send message:', error);
      Alert.alert('Error', 'Failed to send message');
    },
  });

  const downloadPDFMutation = trpc.complaints.generatePDF.useMutation({
    onSuccess: (data: { pdfBase64: string }) => {
      console.log('PDF generated successfully');
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = `data:application/pdf;base64,${data.pdfBase64}`;
        link.download = `complaint-${referenceNumber}.pdf`;
        link.click();
      } else {
        Alert.alert('Success', 'PDF downloaded successfully');
      }
    },
    onError: (error) => {
      console.error('Failed to generate PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF');
    },
  });

  const handleCopyReference = useCallback(() => {
    console.log('Copying reference:', referenceNumber);
    if (Platform.OS === 'web') {
      navigator.clipboard.writeText(referenceNumber);
    }
    Alert.alert('Copied!', 'Reference number copied to clipboard');
  }, [referenceNumber]);

  const handleUpdatePreferences = useCallback(() => {
    console.log('Updating preferences:', { emailEnabled, smsEnabled });
    updatePreferencesMutation.mutate({
      complaintId: referenceNumber,
      emailEnabled,
      smsEnabled,
    });
  }, [emailEnabled, smsEnabled, referenceNumber, updatePreferencesMutation]);

  const handleSendMessage = useCallback(() => {
    if (!message.trim()) return;
    console.log('Sending message:', message);
    sendMessageMutation.mutate({
      complaintId: referenceNumber,
      message: message.trim(),
    });
  }, [message, referenceNumber, sendMessageMutation]);

  const handleDownloadPDF = useCallback(() => {
    console.log('Downloading PDF for:', referenceNumber);
    downloadPDFMutation.mutate({ complaintId: referenceNumber });
  }, [referenceNumber, downloadPDFMutation]);

  const handleTrackStatus = useCallback(() => {
    console.log('Navigating to dashboard');
    router.replace('/(tabs)/(dashboard)/dashboard' as any);
  }, [router]);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + spacing.xl },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.successHeader}>
            <View style={[styles.successIcon, { backgroundColor: '#10b981' + '20' }]}>
              <CheckCircle2 size={48} color="#10b981" />
            </View>
            <Text style={[styles.successTitle, { color: theme.colors.foreground }]}>
              {t.success.title}
            </Text>
            <Text style={[styles.successSubtitle, { color: theme.colors.mutedForeground }]}>
              {t.success.subtitle}
            </Text>
          </View>

          <Card elevation="lg" style={styles.card}>
            <Text style={[styles.label, { color: theme.colors.mutedForeground }]}>
              {t.success.referenceLabel}
            </Text>
            <View style={styles.referenceContainer}>
              <Text style={[styles.referenceNumber, { color: theme.colors.primary }]}>
                {referenceNumber}
              </Text>
              <TouchableOpacity
                onPress={handleCopyReference}
                style={[styles.iconButton, { backgroundColor: theme.colors.primary + '10' }]}
                testID="copy-reference-button"
              >
                <Copy size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          </Card>

          {/* <Card elevation="lg" style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.foreground }]}>
              {t.success.nextSteps.title}
            </Text>
            <View style={styles.stepsList}>
              {[
                t.success.nextSteps.step1,
                t.success.nextSteps.step2,
                t.success.nextSteps.step3,
                t.success.nextSteps.step4,
              ].map((step, index) => (
                <View key={index} style={styles.stepRow}>
                  <View style={[styles.stepNumber, { backgroundColor: theme.colors.primary }]}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={[styles.stepText, { color: theme.colors.foreground }]}>{step}</Text>
                </View>
              ))}
            </View>
          </Card> */}

          {/* <Card elevation="lg" style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.foreground }]}>
              {t.success.timeline.title}
            </Text>
            <View style={styles.timelineList}>
              <View style={styles.timelineRow}>
                <View style={[styles.timelineDot, { backgroundColor: '#10b981' }]} />
                <Text style={[styles.timelineText, { color: theme.colors.foreground }]}>
                  {t.success.timeline.acknowledgment}
                </Text>
              </View>
              <View style={styles.timelineRow}>
                <View style={[styles.timelineDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={[styles.timelineText, { color: theme.colors.foreground }]}>
                  {t.success.timeline.investigation}
                </Text>
              </View>
              <View style={styles.timelineRow}>
                <View style={[styles.timelineDot, { backgroundColor: '#1e3a8a' }]} />
                <Text style={[styles.timelineText, { color: theme.colors.foreground }]}>
                  {t.success.timeline.updates}
                </Text>
              </View>
            </View>
          </Card> */}

          {/* <Card elevation="lg" style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.foreground }]}>
              {t.success.contact.title}
            </Text>
            <View style={styles.contactList}>
              <View style={styles.contactRow}>
                <Mail size={20} color={theme.colors.primary} />
                <Text style={[styles.contactText, { color: theme.colors.foreground }]}>
                  {t.success.contact.email}
                </Text>
              </View>
              <View style={styles.contactRow}>
                <Phone size={20} color={theme.colors.primary} />
                <Text style={[styles.contactText, { color: theme.colors.foreground }]}>
                  {t.success.contact.phone}
                </Text>
              </View>
              <TouchableOpacity style={styles.contactRow} onPress={handleTrackStatus}>
                <ExternalLink size={20} color={theme.colors.primary} />
                <Text style={[styles.contactText, { color: theme.colors.primary }]}>
                  {t.success.contact.portal}
                </Text>
              </TouchableOpacity>
            </View>
          </Card> */}

          {/* <Card elevation="lg" style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.foreground }]}>
              {t.success.preferences.title}
            </Text>
            <View style={styles.preferencesList}>
              <View style={styles.preferenceRow}>
                <Text style={[styles.preferenceText, { color: theme.colors.foreground }]}>
                  {t.success.preferences.emailLabel}
                </Text>
                <Switch
                  value={emailEnabled}
                  onValueChange={setEmailEnabled}
                  trackColor={{ false: theme.colors.border, true: theme.colors.primary + '80' }}
                  thumbColor={emailEnabled ? theme.colors.primary : theme.colors.mutedForeground}
                  testID="email-toggle"
                />
              </View>
              <View style={styles.preferenceRow}>
                <Text style={[styles.preferenceText, { color: theme.colors.foreground }]}>
                  {t.success.preferences.smsLabel}
                </Text>
                <Switch
                  value={smsEnabled}
                  onValueChange={setSmsEnabled}
                  trackColor={{ false: theme.colors.border, true: theme.colors.primary + '80' }}
                  thumbColor={smsEnabled ? theme.colors.primary : theme.colors.mutedForeground}
                  testID="sms-toggle"
                />
              </View>
            </View>
            <Button
              variant="solid"
              size="md"
              onPress={handleUpdatePreferences}
              disabled={updatePreferencesMutation.isPending}
              testID="save-preferences-button"
            >
              <Text style={styles.buttonText}>{t.actions.save}</Text>
            </Button>
          </Card>

          <Card elevation="lg" style={styles.card}>
            <Text style={[styles.cardTitle, { color: theme.colors.foreground }]}>
              {t.success.mailbox.title}
            </Text>
            {messages.length === 0 ? (
              <Text style={[styles.noMessages, { color: theme.colors.mutedForeground }]}>
                {t.success.mailbox.noMessages}
              </Text>
            ) : (
              <View style={styles.messagesList}>
                {messages.map((msg) => (
                  <View
                    key={msg.id}
                    style={[styles.messageCard, { backgroundColor: theme.colors.card }]}
                  >
                    <Text style={[styles.messageText, { color: theme.colors.foreground }]}>
                      {msg.text}
                    </Text>
                    <Text style={[styles.messageTime, { color: theme.colors.mutedForeground }]}>
                      {new Date(msg.timestamp).toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.messageInput}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                    color: theme.colors.foreground,
                  },
                ]}
                placeholder={t.success.mailbox.placeholder}
                placeholderTextColor={theme.colors.mutedForeground}
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={3}
                testID="message-input"
              />
              <Button
                variant="solid"
                size="md"
                onPress={handleSendMessage}
                disabled={!message.trim() || sendMessageMutation.isPending}
                testID="send-message-button"
              >
                <Send size={20} color="#ffffff" />
              </Button>
            </View>
          </Card> */}

          <View style={styles.actions}>
            {/* <Button
              variant="outline"
              size="lg"
              fullWidth
              onPress={handleDownloadPDF}
              disabled={downloadPDFMutation.isPending}
              testID="download-pdf-button"
            >
              <Download size={20} color={theme.colors.primary} />
              <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>
                {t.success.downloadSummary}
              </Text>
            </Button>

            <Button
              variant="solid"
              size="lg"
              fullWidth
              onPress={handleTrackStatus}
              testID="track-status-button"
            >
              <Text style={styles.buttonText}>{t.success.trackStatus}</Text>
            </Button> */}

            <Button
              variant="ghost"
              size="md"
              fullWidth
              onPress={() => router.replace('/(tabs)/(dashboard)/dashboard' as any)}
              testID="back-dashboard-button"
            >
              <Text style={[styles.actionButtonText, { color: theme.colors.mutedForeground }]}>
                {t.success.backToDashboard}
              </Text>
            </Button>
          </View>
        </ScrollView>
      </View>
    </>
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
    paddingTop: spacing.xl,
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successTitle: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  successSubtitle: {
    fontSize: fontSize.base,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: spacing.md,
  },
  card: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  referenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  referenceNumber: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    flex: 1,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.md,
  },
  stepsList: {
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumberText: {
    color: '#ffffff',
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold as any,
  },
  stepText: {
    flex: 1,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  timelineList: {
    gap: spacing.md,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  timelineText: {
    flex: 1,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  contactList: {
    gap: spacing.md,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  contactText: {
    fontSize: fontSize.base,
  },
  preferencesList: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preferenceText: {
    fontSize: fontSize.base,
  },
  noMessages: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginVertical: spacing.lg,
    lineHeight: 20,
  },
  messagesList: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  messageCard: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  messageText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: fontSize.xs,
  },
  messageInput: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: fontSize.base,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  actionButtonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
});
