import React, { useEffect } from 'react';
import {
  Modal as RNModal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  type ModalProps as RNModalProps,
} from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { borderRadius, fontSize, fontWeight, shadows, spacing } from '@/theme';
import { Button } from './Button';

type ModalProps = Omit<RNModalProps, 'visible'> & {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
};

export function Modal({
  visible,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  ...props
}: ModalProps) {
  const { theme } = useTheme();

  useEffect(() => {
    if (visible) {
      console.log('Modal opened:', title);
    }
  }, [visible, title]);

  const sizeStyles = {
    sm: { maxWidth: 400 },
    md: { maxWidth: 500 },
    lg: { maxWidth: 700 },
  };

  return (
    <RNModal
      {...props}
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.overlay} onPress={onClose}>
          <Pressable
            style={[
              styles.content,
              sizeStyles[size],
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
                borderWidth: theme.isHighContrast ? 2 : 0,
              },
              shadows.xl,
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.header}>
              {title && (
                <Text
                  style={[
                    styles.title,
                    {
                      color: theme.colors.cardForeground,
                      fontWeight: fontWeight.bold,
                    },
                  ]}
                >
                  {title}
                </Text>
              )}
              <Pressable
                onPress={onClose}
                style={styles.closeButton}
                accessibilityLabel="Close modal"
                accessibilityRole="button"
              >
                <X size={24} color={theme.colors.foreground} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.bodyScroll}
              contentContainerStyle={styles.body}
              showsVerticalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>

            {footer && <View style={styles.footer}>{footer}</View>}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </RNModal>
  );
}

type DialogProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger';
};

export function Dialog({
  visible,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
}: DialogProps) {
  const { theme } = useTheme();

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <View style={styles.dialogFooter}>
          <Button
            variant="outline"
            onPress={onClose}
            style={styles.dialogButton}
          >
            <Text>{cancelText}</Text>
          </Button>
          <Button
            variant={variant === 'danger' ? 'solid' : 'solid'}
            onPress={() => {
              onConfirm();
              onClose();
            }}
            style={[
              styles.dialogButton,
              variant === 'danger' && {
                backgroundColor: theme.colors.error,
              },
            ]}
          >
            <Text>{confirmText}</Text>
          </Button>
        </View>
      }
    >
      <Text style={{ color: theme.colors.cardForeground }}>{description}</Text>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  content: {
    width: '100%',
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    fontSize: fontSize.xl,
    flex: 1,
  },
  closeButton: {
    padding: spacing.xs,
    marginLeft: spacing.md,
  },
  keyboardAvoid: {
    flex: 1,
  },
  bodyScroll: {
    maxHeight: 500,
  },
  body: {
    padding: spacing.lg,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  dialogFooter: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'flex-end',
  },
  dialogButton: {
    flex: 1,
  },
});
