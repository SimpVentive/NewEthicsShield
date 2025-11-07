import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Shield,
  Lock,
  Eye,
  Search,
  Bell,
  Paperclip,
  AlertCircle,
} from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { AuthContext, useAuth } from '@/hooks/auth-store';

export default function WelcomeScreen() {
  const { isAuthenticated,user } = useAuth();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const expectations = [
    { icon: Lock, text: t.expectations.confidential, color: '#10b981' },
    { icon: Eye, text: t.expectations.anonymous, color: '#3b82f6' },
    { icon: Search, text: t.expectations.investigation, color: '#f59e0b' },
    { icon: Bell, text: t.expectations.updates, color: '#8b5cf6' },
  ];

  useEffect(() => {
    let isMounted = true;
    
    const checkAuth = () => {
      try {
        if (!isMounted) return;
        
        if (!isAuthenticated) {
          router.replace('/');
        } else {
          console.log('User is authenticated:', user?.id);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Dashboard auth check error:', error);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    
    checkAuth();
    
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, router]);

  const handleProceed = () => {
    console.log('Proceeding to tabs');
    router.replace('/(tabs)/(dashboard)/dashboard');
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Shield size={48} color="#1e3a8a" strokeWidth={2.5} />
          </View>
          <Text style={styles.title}>{t.welcome.title}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.mutedForeground }]}>
            {t.welcome.subtitle}
          </Text>
        </View>

        <View style={styles.languageSection}>
          <LanguageSwitcher />
        </View>

        <View
          style={[
            styles.importantSection,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <View style={styles.iconBadge}>
              <AlertCircle size={24} color="#ef4444" />
            </View>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.colors.cardForeground },
              ]}
            >
              {t.important.title}
            </Text>
          </View>

          <Text
            style={[
              styles.bodyText,
              { color: theme.colors.cardForeground },
            ]}
          >
            {t.important.message}
          </Text>

          <View style={styles.attachmentNote}>
            <View style={styles.attachmentHeader}>
              <Paperclip size={20} color="#1e3a8a" />
              <Text
                style={[
                  styles.noteTitle,
                  { color: theme.colors.cardForeground },
                ]}
              >
                {t.important.note}
              </Text>
            </View>
            <Text
              style={[
                styles.noteText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              {t.important.attachments}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.expectationsSection,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.colors.cardForeground },
            ]}
          >
            {t.expectations.title}
          </Text>

          <View style={styles.expectationsList}>
            {expectations.map((item, index) => {
              const Icon = item.icon;
              return (
                <View key={index} style={styles.expectationItem}>
                  <View
                    style={[
                      styles.expectationIcon,
                      { backgroundColor: item.color + '20' },
                    ]}
                  >
                    <Icon size={20} color={item.color} />
                  </View>
                  <Text
                    style={[
                      styles.expectationText,
                      { color: theme.colors.cardForeground },
                    ]}
                  >
                    {item.text}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            variant="solid"
            size="lg"
            fullWidth
            onPress={handleProceed}
            testID="proceed-button"
          >
            <Text style={styles.proceedButtonText}>{t.actions.proceed}</Text>
          </Button>
        </View>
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
  },
  header: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(30, 58, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(30, 58, 138, 0.2)',
  },
  title: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold as any,
    color: '#1e3a8a',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.base,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.md,
  },
  languageSection: {
    marginBottom: spacing.lg,
  },
  importantSection: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
    flex: 1,
  },
  bodyText: {
    fontSize: fontSize.base,
    lineHeight: 24,
  },
  attachmentNote: {
    backgroundColor: 'rgba(30, 58, 138, 0.05)',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  attachmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  noteTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  noteText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  expectationsSection: {
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  expectationsList: {
    gap: spacing.md,
  },
  expectationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  expectationIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  expectationText: {
    fontSize: fontSize.base,
    flex: 1,
    lineHeight: 22,
  },
  actions: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  proceedButtonText: {
    color: '#ffffff',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
});
