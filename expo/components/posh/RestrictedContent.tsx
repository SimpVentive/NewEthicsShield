import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Lock, EyeOff } from 'lucide-react-native';

interface RestrictedContentProps {
  message?: string;
  type?: 'locked' | 'masked';
  compact?: boolean;
}

export default function RestrictedContent({
  message = 'This content is restricted under Section 16 of the POSH Act.',
  type = 'locked',
  compact = false,
}: RestrictedContentProps) {
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        {type === 'locked' ? (
          <Lock size={12} color="#dc2626" />
        ) : (
          <EyeOff size={12} color="#b45309" />
        )}
        <Text style={[styles.compactText, type === 'locked' ? styles.lockedText : styles.maskedText]}>
          {message}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, type === 'locked' ? styles.lockedBg : styles.maskedBg]}>
      <View style={styles.iconContainer}>
        {type === 'locked' ? (
          <Lock size={24} color="#dc2626" />
        ) : (
          <EyeOff size={24} color="#b45309" />
        )}
      </View>
      <Text style={[styles.title, type === 'locked' ? styles.lockedTitle : styles.maskedTitle]}>
        {type === 'locked' ? 'Content Restricted' : 'Content Masked'}
      </Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 12,
    marginVertical: 8,
  },
  lockedBg: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  maskedBg: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '700' as const,
    marginBottom: 6,
  },
  lockedTitle: {
    color: '#dc2626',
  },
  maskedTitle: {
    color: '#b45309',
  },
  message: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center' as const,
    lineHeight: 19,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  compactText: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  lockedText: {
    color: '#dc2626',
  },
  maskedText: {
    color: '#b45309',
  },
});
