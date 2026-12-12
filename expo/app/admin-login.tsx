import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ShieldCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  AlertCircle,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/hooks/auth-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resetAuthExpiration } from '@/lib/auth-session';

export default function AdminLoginScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFACode, setTwoFACode] = useState('');
  const [userId, setUserId] = useState<number | null>(null);
  
  const { createVerify2FAMutation } = useAuth();
  
  const adminLoginMutation = trpc.auth.adminLogin.useMutation({
    onSuccess: async (data) => {
      console.log('Admin login response:', data);
      
      if (data.require2FA) {
        setShow2FA(true);
        setUserId(data.userId);
      } else {
        if (data.user && data.token) {
          await AsyncStorage.setItem('user', JSON.stringify(data.user));
          await AsyncStorage.setItem('token', data.token);
          resetAuthExpiration();
        }
        router.replace('/(admin)/admin-dashboard' as any);
      }
    },
    onError: (error) => {
      console.error('Admin login error:', error);
      
      // Parse the error message to be user-friendly
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.message) {
        if (error.message.includes('JSON') || error.message.includes('Unexpected character')) {
          errorMessage = 'Server connection error. Please check your internet and try again.';
        } else if (error.message.includes('UNAUTHORIZED')) {
          errorMessage = 'Invalid credentials or insufficient permissions.';
        } else if (error.message.includes('FORBIDDEN')) {
          errorMessage = error.message;
        } else if (error.message.includes('Network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
    },
  });

  const validateForm = () => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!password.trim()) {
      setError('Password is required');
      return false;
    }
    if (password.length < 7) {
      setError('Password must be at least 7 characters');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    setError('');

    if (!validateForm()) {
      return;
    }

    console.log('Admin logging in:', { email });
    adminLoginMutation.mutate({ email, password });
  };

  const handleVerify2FA = async () => {
    if (!twoFACode.trim() || twoFACode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }
    
    if (!userId) {
      setError('Session expired. Please login again.');
      return;
    }

    console.log('Verifying admin 2FA:', twoFACode);
    createVerify2FAMutation.mutate(
      { userId: userId ? String(userId) : '0', code: twoFACode },
      {
        onSuccess: async (data) => {
          console.log('Admin 2FA verification successful');
          console.log('Login successful, no 2FA required');
          if (data.user) {
            await AsyncStorage.setItem('user', JSON.stringify(data.user));
            await AsyncStorage.setItem('token', data.token);
            resetAuthExpiration();
          }
          router.replace('/(admin)/admin-dashboard' as any);
        },
        onError: (error) => {
          console.error('Admin 2FA verification error:', error);
          
          // Parse the error message to be user-friendly
          let errorMessage = 'Invalid code. Please try again.';
          
          if (error.message) {
            if (error.message.includes('JSON') || error.message.includes('Unexpected character')) {
              errorMessage = 'Server connection error. Please try again.';
            } else if (error.message.includes('expired') || error.message.includes('Invalid or expired')) {
              errorMessage = 'Code has expired. Please login again.';
            } else if (error.message.includes('not found') || error.message.includes('User not found')) {
              errorMessage = 'Session expired. Please login again.';
            } else if (error.message.includes('Network') || error.message.includes('fetch')) {
              errorMessage = 'Network error. Please check your internet connection.';
            } else {
              errorMessage = error.message;
            }
          }
          
          setError(errorMessage);
        },
      }
    );
  };

  const handleBackToEmployeeLogin = () => {
    router.replace('/');
  };

  if (show2FA) {
    return (
      <SafeAreaView
            style={{
              flex: 1,
              backgroundColor: '#1e3a8a',
              paddingTop: insets.top,
              paddingBottom: insets.bottom, // ⭐ Important for Android button navigation
            }}
            edges={['top', 'bottom']} // ensures Android button-nav space is added
          >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + spacing.xl,
              paddingBottom: insets.bottom + spacing.xl,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={[styles.logoContainer, { backgroundColor: '#7c3aed20' }]}>
              <ShieldCheck size={48} color="#7c3aed" strokeWidth={2.5} />
            </View>
            <Text style={[styles.title, { color: '#7c3aed' }]}>
              Admin Portal
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.mutedForeground }]}
            >
              Two-Factor Authentication
            </Text>
          </View>

          <View
            style={[
              styles.formCard,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.instructionText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              Enter the 6-digit code from your authenticator app
            </Text>

            <Input
              label="2FA Code"
              value={twoFACode}
              onChangeText={(text) => setTwoFACode(text.replace(/[^0-9]/g, ''))}
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              error={error}
              testID="2fa-code-input"
            />

            <Button
              variant="solid"
              size="lg"
              fullWidth
              onPress={handleVerify2FA}
              loading={createVerify2FAMutation.isPending}
              testID="verify-2fa-button"
              style={{ backgroundColor: '#7c3aed' }}
            >
              <Text style={{ color: '#ffffff' }}>Verify & Login</Text>
            </Button>

            <Pressable
              onPress={() => setShow2FA(false)}
              style={styles.backButton}
            >
              <Text style={[styles.linkText, { color: '#7c3aed' }]}>
                ← Go Back
              </Text>
            </Pressable>
          </View>

          <View style={styles.securityNotice}>
            <Lock size={16} color={theme.colors.mutedForeground} />
            <Text
              style={[
                styles.securityText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              Secured with 256-bit encryption
            </Text>
          </View>
        </ScrollView>
      </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: '#1e3a8a',
            paddingTop: insets.top,
            paddingBottom: insets.bottom, // ⭐ Important for Android button navigation
          }}
          edges={['top', 'bottom']} // ensures Android button-nav space is added
        >
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: '#7c3aed20' }]}>
            <ShieldCheck size={48} color="#7c3aed" strokeWidth={2.5} />
          </View>
          <Text style={[styles.title, { color: '#7c3aed' }]}>Admin Portal</Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.mutedForeground }]}
          >
            Secure Administrative Access
          </Text>
        </View>

        <View
          style={[
            styles.alertBanner,
            { backgroundColor: '#7c3aed10', borderColor: '#7c3aed' },
          ]}
        >
          <AlertCircle size={20} color="#7c3aed" />
          <Text style={[styles.alertText, { color: '#7c3aed' }]}>
            This portal is for authorized administrators only. All access is
            logged and monitored.
          </Text>
        </View>

        <View
          style={[
            styles.formCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.formHeader}>
            <Mail size={24} color="#7c3aed" />
            <Text
              style={[
                styles.formTitle,
                { color: theme.colors.cardForeground },
              ]}
            >
              Administrator Login
            </Text>
          </View>

          <Input
            label="Email Address"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (error) setError('');
            }}
            placeholder="admin@company.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            testID="admin-email-input"
          />

          <View>
            <Input
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (error) setError('');
              }}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              error={error}
              testID="admin-password-input"
            />
            <Pressable
              style={styles.passwordToggle}
              onPress={() => setShowPassword(!showPassword)}
              testID="toggle-password-visibility"
            >
              {showPassword ? (
                <EyeOff size={20} color={theme.colors.mutedForeground} />
              ) : (
                <Eye size={20} color={theme.colors.mutedForeground} />
              )}
            </Pressable>
          </View>

          <Button
            variant="solid"
            size="lg"
            fullWidth
            onPress={handleLogin}
            loading={adminLoginMutation.isPending}
            testID="admin-login-button"
            style={{ backgroundColor: '#7c3aed' }}
          >
            <Text style={{ color: '#ffffff' }}>Sign In</Text>
          </Button>

          <View style={styles.divider}>
            <View
              style={[
                styles.dividerLine,
                { backgroundColor: theme.colors.border },
              ]}
            />
          </View>

          <Pressable
            onPress={handleBackToEmployeeLogin}
            style={styles.switchPortalButton}
            testID="back-to-employee-login"
          >
            <Text
              style={[
                styles.switchPortalText,
                { color: theme.colors.mutedForeground },
              ]}
            >
              Not an administrator?{' '}
              <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>
                Go to Employee Portal
              </Text>
            </Text>
          </Pressable>
        </View>

        <View style={styles.securityBadges}>
          <View style={styles.badge}>
            <Lock size={16} color={theme.colors.mutedForeground} />
            <Text
              style={[styles.badgeText, { color: theme.colors.mutedForeground }]}
            >
              256-bit Encryption
            </Text>
          </View>
          <View style={styles.badge}>
            <ShieldCheck size={16} color={theme.colors.mutedForeground} />
            <Text
              style={[styles.badgeText, { color: theme.colors.mutedForeground }]}
            >
              Audit Trail Enabled
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.colors.mutedForeground }]}>
            © 2025 EthicsShield Admin Portal
          </Text>
          <Text
            style={[
              styles.footerTextSmall,
              { color: theme.colors.mutedForeground },
            ]}
          >
            Unauthorized access is prohibited and will be prosecuted
          </Text>
        </View>
      </ScrollView>
    </View>
    </SafeAreaView>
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
    marginBottom: spacing.xl,
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#7c3aed30',
  },
  title: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold as any,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  alertText: {
    fontSize: fontSize.sm,
    flex: 1,
    lineHeight: 20,
  },
  formCard: {
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  formTitle: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
  },
  passwordToggle: {
    position: 'absolute',
    right: spacing.md,
    top: 36,
    padding: spacing.sm,
  },
  divider: {
    marginVertical: spacing.sm,
  },
  dividerLine: {
    height: 1,
  },
  switchPortalButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  switchPortalText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  securityBadges: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  badgeText: {
    fontSize: fontSize.xs,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.lg,
  },
  footerText: {
    fontSize: fontSize.sm,
  },
  footerTextSmall: {
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: fontSize.base,
    lineHeight: 24,
    textAlign: 'center',
  },
  backButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  linkText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  securityText: {
    fontSize: fontSize.xs,
  },
});
