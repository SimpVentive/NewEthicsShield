import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Search,
  Filter,
  Mail,
  MailOpen,
  Send,
  Plus,
  User,
  Calendar,
  X,
} from 'lucide-react-native';
import { trpc } from '@/lib/trpc';

type MessageFilter = 'all' | 'internal' | 'external';

type Message = {
  id: string;
  complaintId: string;
  caseId: string;
  sender: {
    id: string;
    name: string;
    role: string;
  };
  recipient: {
    id: string;
    name: string;
    role: string;
  };
  subject: string;
  message: string;
  messageType: 'internal' | 'external';
  status: 'delivered' | 'sent' | 'failed';
  sentAt: string;
  readAt: string | null;
};

export default function Communications() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [messageFilter, setMessageFilter] = useState<MessageFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeForm, setComposeForm] = useState({
    complaintId: '',
    recipientId: '',
    subject: '',
    message: '',
    messageType: 'internal' as 'internal' | 'external',
  });

  const { data, isLoading, refetch } = trpc.admin.communications.listMessages.useQuery({
    messageType: messageFilter,
    page: 1,
    limit: 50,
  });

  const sendMessageMutation = trpc.admin.communications.sendMessage.useMutation({
    onSuccess: () => {
      setShowComposeModal(false);
      setComposeForm({
        complaintId: '',
        recipientId: '',
        subject: '',
        message: '',
        messageType: 'internal',
      });
      refetch();
    },
  });

  const handleSendMessage = () => {
    if (
      composeForm.complaintId &&
      composeForm.recipientId &&
      composeForm.subject &&
      composeForm.message
    ) {
      sendMessageMutation.mutate(composeForm);
    }
  };

  const filteredMessages = data?.messages.filter((msg: Message) =>
    msg.subject.toLowerCase().includes(searchText.toLowerCase()) ||
    msg.message.toLowerCase().includes(searchText.toLowerCase()) ||
    msg.sender.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const getMessageTypeColor = (type: string) => {
    return type === 'internal' ? '#3b82f6' : '#10b981';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return '#10b981';
      case 'sent':
        return '#3b82f6';
      case 'failed':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: 'Communications',
          headerShown: true,
          headerStyle: { backgroundColor: '#1e3a8a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' as any },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/(admin)/dashboard' as any)}
              style={{ marginLeft: 16 }}
            >
              <ChevronLeft size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => setShowComposeModal(true)}
              style={{ marginRight: 16 }}
              activeOpacity={0.7}
            >
              <Plus size={24} color="#ffffff" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            placeholderTextColor="#9ca3af"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
          activeOpacity={0.7}
        >
          <Filter size={20} color={showFilters ? '#ffffff' : '#6b7280'} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <Text style={styles.filterLabel}>Message Type</Text>
          <View style={styles.filterOptions}>
            {(['all', 'internal', 'external'] as MessageFilter[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterChip,
                  messageFilter === type && styles.filterChipActive,
                ]}
                onPress={() => setMessageFilter(type)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    messageFilter === type && styles.filterChipTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1e3a8a" />
        </View>
      ) : (
        <>
          <View style={styles.statsBar}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{data?.messages.length || 0}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#3b82f6' }]}>
                {data?.messages.filter((m: Message) => m.messageType === 'internal').length || 0}
              </Text>
              <Text style={styles.statLabel}>Internal</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#10b981' }]}>
                {data?.messages.filter((m: Message) => m.messageType === 'external').length || 0}
              </Text>
              <Text style={styles.statLabel}>External</Text>
            </View>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
            {filteredMessages?.map((message: Message) => {
              const isRead = message.readAt !== null;
              const MessageIcon = isRead ? MailOpen : Mail;

              return (
                <TouchableOpacity
                  key={message.id}
                  style={[styles.messageCard, !isRead && styles.messageCardUnread]}
                  onPress={() => setSelectedMessage(message)}
                  activeOpacity={0.7}
                >
                  <View style={styles.messageHeader}>
                    <View style={styles.messageHeaderLeft}>
                      <MessageIcon
                        size={18}
                        color={isRead ? '#9ca3af' : '#1e3a8a'}
                        style={{ marginRight: 8 }}
                      />
                      <Text style={[styles.messageSubject, !isRead && styles.messageSubjectUnread]}>
                        {message.subject}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.typeBadge,
                        { backgroundColor: `${getMessageTypeColor(message.messageType)}15` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          { color: getMessageTypeColor(message.messageType) },
                        ]}
                      >
                        {message.messageType.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.messageInfo}>
                    <View style={styles.infoRow}>
                      <User size={14} color="#6b7280" />
                      <Text style={styles.infoText}>From: {message.sender.name}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <User size={14} color="#6b7280" />
                      <Text style={styles.infoText}>To: {message.recipient.name}</Text>
                    </View>
                  </View>

                  <Text style={styles.messagePreview} numberOfLines={2}>
                    {message.message}
                  </Text>

                  <View style={styles.messageFooter}>
                    <View style={styles.infoRow}>
                      <Calendar size={12} color="#9ca3af" />
                      <Text style={styles.messageDate}>
                        {new Date(message.sentAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(message.status) },
                      ]}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}

            {filteredMessages?.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No messages found</Text>
                <Text style={styles.emptyStateSubtext}>
                  Try adjusting your filters or search criteria
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}

      <Modal
        visible={selectedMessage !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMessage(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Message Details</Text>
              <TouchableOpacity onPress={() => setSelectedMessage(null)} activeOpacity={0.7}>
                <X size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            {selectedMessage && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subject:</Text>
                  <Text style={styles.detailValue}>{selectedMessage.subject}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>From:</Text>
                  <Text style={styles.detailValue}>
                    {selectedMessage.sender.name} ({selectedMessage.sender.role})
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>To:</Text>
                  <Text style={styles.detailValue}>
                    {selectedMessage.recipient.name} ({selectedMessage.recipient.role})
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Case ID:</Text>
                  <Text style={styles.detailValue}>{selectedMessage.caseId}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Type:</Text>
                  <Text style={styles.detailValue}>{selectedMessage.messageType}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Sent At:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedMessage.sentAt).toLocaleString()}
                  </Text>
                </View>
                {selectedMessage.readAt && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Read At:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(selectedMessage.readAt).toLocaleString()}
                    </Text>
                  </View>
                )}
                <View style={[styles.detailRow, { flexDirection: 'column', alignItems: 'flex-start' }]}>
                  <Text style={styles.detailLabel}>Message:</Text>
                  <Text style={[styles.detailValue, { marginTop: 8 }]}>
                    {selectedMessage.message}
                  </Text>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showComposeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowComposeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Compose Message</Text>
              <TouchableOpacity onPress={() => setShowComposeModal(false)} activeOpacity={0.7}>
                <X size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Complaint ID *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter complaint ID"
                  placeholderTextColor="#9ca3af"
                  value={composeForm.complaintId}
                  onChangeText={(text) => setComposeForm({ ...composeForm, complaintId: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Recipient ID *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter recipient ID"
                  placeholderTextColor="#9ca3af"
                  value={composeForm.recipientId}
                  onChangeText={(text) => setComposeForm({ ...composeForm, recipientId: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter subject"
                  placeholderTextColor="#9ca3af"
                  value={composeForm.subject}
                  onChangeText={(text) => setComposeForm({ ...composeForm, subject: text })}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Message Type *</Text>
                <View style={styles.radioGroup}>
                  {(['internal', 'external'] as const).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={styles.radioOption}
                      onPress={() => setComposeForm({ ...composeForm, messageType: type })}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.radio,
                          composeForm.messageType === type && styles.radioSelected,
                        ]}
                      />
                      <Text style={styles.radioLabel}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Message *</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Enter your message"
                  placeholderTextColor="#9ca3af"
                  value={composeForm.message}
                  onChangeText={(text) => setComposeForm({ ...composeForm, message: text })}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.sendButton,
                  sendMessageMutation.isPending && styles.sendButtonDisabled,
                ]}
                onPress={handleSendMessage}
                disabled={sendMessageMutation.isPending}
                activeOpacity={0.7}
              >
                {sendMessageMutation.isPending ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Send size={18} color="#ffffff" />
                    <Text style={styles.sendButtonText}>Send Message</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchBar: {
    flex: 1,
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
  filterButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  filtersPanel: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#374151',
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: {
    backgroundColor: '#1e3a8a',
    borderColor: '#1e3a8a',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
  },
  filterChipTextActive: {
    color: '#ffffff',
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
  messageCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  messageCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: '#1e3a8a',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  messageHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  messageSubject: {
    fontSize: 15,
    fontWeight: '600' as any,
    color: '#374151',
    flex: 1,
  },
  messageSubjectUnread: {
    color: '#111827',
    fontWeight: '700' as any,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700' as any,
  },
  messageInfo: {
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
  messagePreview: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
    marginBottom: 12,
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  messageDate: {
    fontSize: 11,
    color: '#9ca3af',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
    color: '#111827',
  },
  modalBody: {
    padding: 20,
  },
  detailRow: {
    marginBottom: 16,
    flexDirection: 'row',
    gap: 8,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#6b7280',
    minWidth: 80,
  },
  detailValue: {
    fontSize: 13,
    color: '#111827',
    flex: 1,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600' as any,
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  formTextArea: {
    minHeight: 120,
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  radioSelected: {
    borderColor: '#1e3a8a',
    backgroundColor: '#1e3a8a',
  },
  radioLabel: {
    fontSize: 14,
    color: '#374151',
  },
  sendButton: {
    backgroundColor: '#1e3a8a',
    borderRadius: 8,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  sendButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600' as any,
  },
});
