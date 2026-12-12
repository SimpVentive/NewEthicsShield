import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, Fingerprint } from 'lucide-react-native';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/hooks/auth-store';
import { resetAuthExpiration } from '@/lib/auth-session';

type LoginMethod = 'employeeId' | 'mobile';

type EmployeeAuthModalProps = {
  visible: boolean;
  onClose: () => void;
  action: 'complaint' | 'awareness' | null;
};

export function EmployeeAuthModal({ visible, onClose, action }: EmployeeAuthModalProps) {
  const { theme } = useTheme();
  const router = useRouter();
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('employeeId');
  const [employeeId, setEmployeeId] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [twoFACode, setTwoFACode] = useState('');
  const [userid, setUserid] = useState('');
  const { createVerify2FAMutation  } = useAuth();

  const [forgotPasswordVisible, setForgotPasswordVisible] = useState(false);

  const validateForm = () => {
    if (!employeeId.trim()) {
      setError('Employee ID is required');
      return false;
    }
    if (!mobile.trim()) {
      setError('Mobile number is required');
      return false;
    }
    /*if (!password.trim()) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }*/
    return true;
  };

  

  const createLoginMutation = trpc.auth.employeeLogin.useMutation({
    onSuccess: async (data) => {
      console.log('Login successful:', data);
      setUserid(data.userId);
      setIsLoading(false);
      if (data.require2FA) {
        setShow2FA(true);
      } else {
        console.log('Login successful, no 2FA required');
        if (data.user && data.token) {
          await AsyncStorage.setItem('user', JSON.stringify(data.user));
          await AsyncStorage.setItem('token', data.token);
          resetAuthExpiration();
        }
        onClose();
        console.log("action "+action);
        //router.push('/welcome' as any);
        /*if (action === 'awareness') {
          console.log("action "+action);
          router.replace('/(tabs)/(learning)/learning' as any);
        } else {
          router.push('/welcome' as any);
        }*/
      }
    },
    onError: (error) => {
      console.error('Login failed:', error);
      console.error('Error message:', error.message);
      setIsLoading(false);
      
      const backendUrl = process.env.EXPO_PUBLIC_RORK_API_BASE_URL || 'https://apitesting.ethicsshield.in';
      
      if (error.message.includes('JSON Parse') || error.message.includes('Unexpected character')) {
        setError(`Server error: Backend returned HTML instead of JSON.\n\nBackend URL: ${backendUrl}`);
      } else if (error.message.includes('Failed to fetch') || error.message.includes('fetch') || error.message.includes('timeout') || error.message.includes('Network')) {
        setError(`Cannot reach backend. Please check your internet connection.\n\nAPI: ${backendUrl}`);
      } else if (error.message.includes('404')) {
        setError(`Backend endpoint not found at ${backendUrl}`);
      } else if (error.message) {
        setError(error.message);
      } else {
        setError('Unable to connect to server. Please check your connection.');
      }
    },
  });


  const handleLogin = async () => {
    setError('');
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    console.log('Logging in:', { loginMethod, employeeId, mobile, rememberMe });
    createLoginMutation.mutate({
      loginMethod,
      identifier: loginMethod === 'employeeId' ? employeeId : mobile,
      employeeId,
      mobile,
      rememberMe,
    }); 
    /*setTimeout(() => {
      setIsLoading(false);
      setShow2FA(true);
    }, 1500);*/
  };

  const handleVerify2FA = async () => {
    if (!twoFACode.trim()) {
      setError('Please enter the 2FA code');
      return;
    }

    setIsLoading(true);
    console.log('Verifying 2FA:', twoFACode);

    try {
      const result = await createVerify2FAMutation.mutateAsync({
        userId: userid,
        code: twoFACode,
      });

      if (result) {
        setIsLoading(false);
        if (result.user) {
          await AsyncStorage.setItem('user', JSON.stringify(result.user));
          await AsyncStorage.setItem('token', result.token);
          resetAuthExpiration();
        }
        console.log('2FA verification successful');
        onClose();
        console.log("action "+action);
        //router.push('/welcome' as any);
        /*if (action === "awareness") {
          console.log("action "+action);
          router.replace('/(tabs)/(learning)/learning' as any);
        } else {
          router.push('/welcome' as any);
        }*/
      }
    } catch (err: any) {
      console.error('2FA verification failed:', err);
      setError(err?.message ? String(err.message) : '2FA verification failed');
      setIsLoading(false);
    }

    /*setTimeout(() => {
      setIsLoading(false);
      console.log('Login successful');
      onClose();
      router.push('/welcome' as any);
    }, 1500);*/
  };

  const handleBiometricLogin = () => {
    console.log('Initiating biometric login');
    setError('');
  };

  const handleForgotPassword = () => {
    setForgotPasswordVisible(true);
  };

  const resetForm = () => {
    setEmployeeId('');
    setMobile('');
    setPassword('');
    setTwoFACode('');
    setError('');
    setShow2FA(false);
    setShowPassword(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (show2FA) {
    return (
      <Modal
        visible={visible}
        onClose={handleClose}
        title="Two-Factor Authentication"
        size="md"
      >
        <View style={styles.modalContent}>
          <Text style={[styles.infoText, { color: theme.colors.mutedForeground }]}>
            Enter the 6-digit code from your authenticator app
          </Text>

          <Input
            label="2FA Code"
            value={twoFACode}
            onChangeText={setTwoFACode}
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
            loading={isLoading}
            testID="verify-2fa-button"
          >
            <Text>Verify & Login</Text>
          </Button>

          <Pressable onPress={() => setShow2FA(false)}>
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>
              Go Back
            </Text>
          </Pressable>
        </View>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        visible={visible && !forgotPasswordVisible}
        onClose={handleClose}
        title="Employee Login"
        size="md"
      >
        <View style={styles.modalContent}>
          {/* <View style={styles.toggleContainer}>
            <Pressable
              style={[
                styles.toggleButton,
                loginMethod === 'employeeId' && [
                  styles.toggleButtonActive,
                  { backgroundColor: theme.colors.primary },
                ],
              ]}
              onPress={() => setLoginMethod('employeeId')}
              testID="toggle-employee-id"
            >
              <Text
                style={[
                  styles.toggleButtonText,
                  {
                    color:
                      loginMethod === 'employeeId'
                        ? theme.colors.primaryForeground
                        : theme.colors.mutedForeground,
                  },
                ]}
              >
                Employee ID
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.toggleButton,
                loginMethod === 'mobile' && [
                  styles.toggleButtonActive,
                  { backgroundColor: theme.colors.primary },
                ],
              ]}
              onPress={() => setLoginMethod('mobile')}
              testID="toggle-mobile"
            >
              <Text
                style={[
                  styles.toggleButtonText,
                  {
                    color:
                      loginMethod === 'mobile'
                        ? theme.colors.primaryForeground
                        : theme.colors.mutedForeground,
                  },
                ]}
              >
                Mobile Number
              </Text>
            </Pressable>
          </View> */}

          
            <Input
              label="Employee ID"
              value={employeeId}
              onChangeText={setEmployeeId}
              placeholder="Enter your employee ID"
              autoCapitalize="none"
              testID="employee-id-input"
            />
          
            <Input
              label="Mobile Number"
              value={mobile}
              onChangeText={setMobile}
              placeholder="00000-00000"
              keyboardType="phone-pad"
              testID="mobile-input"
            />
          

          {/* <View>
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              error={error}
              testID="password-input"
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
          </View> */}

          <View style={styles.optionsRow}>
            <Pressable
              style={styles.checkboxContainer}
              onPress={() => setRememberMe(!rememberMe)}
              testID="remember-me-checkbox"
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: theme.colors.input,
                    backgroundColor: rememberMe
                      ? theme.colors.primary
                      : 'transparent',
                  },
                ]}
              >
                {rememberMe && <View style={styles.checkmark} />}
              </View>
              <Text
                style={[
                  styles.checkboxLabel,
                  { color: theme.colors.foreground },
                ]}
              >
                Remember Me
              </Text>
            </Pressable>

            {/* <Pressable onPress={handleForgotPassword} testID="forgot-password-link">
              <Text style={[styles.linkText, { color: theme.colors.primary }]}>
                Forgot Password?
              </Text>
            </Pressable> */}
          </View>

          <Button
            variant="solid"
            size="lg"
            fullWidth
            onPress={handleLogin}
            loading={isLoading}
            testID="login-button"
          >
            <Text>Login</Text>
          </Button>

          {/* {(Platform.OS === 'ios' || Platform.OS === 'android') && (
            <View style={styles.divider}>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
              />
              <Text style={[styles.dividerText, { color: theme.colors.mutedForeground }]}>
                OR
              </Text>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
              />
            </View>
          )}

          {(Platform.OS === 'ios' || Platform.OS === 'android') && (
            <Button
              variant="outline"
              size="lg"
              fullWidth
              onPress={handleBiometricLogin}
              testID="biometric-login-button"
            >
              <View style={styles.biometricButton}>
                <Fingerprint size={20} color={theme.colors.primary} />
                <Text style={{ color: theme.colors.primary }}>
                  Login with Biometrics
                </Text>
              </View>
            </Button>
          )} */}
        </View>
      </Modal>

      <ForgotPasswordModal
        visible={forgotPasswordVisible}
        onClose={() => setForgotPasswordVisible(false)}
        loginMethod={loginMethod}
      />
    </>
  );
}

type ForgotPasswordModalProps = {
  visible: boolean;
  onClose: () => void;
  loginMethod: LoginMethod;
};

function ForgotPasswordModal({ visible, onClose, loginMethod }: ForgotPasswordModalProps) {
  const { theme } = useTheme();
  const [identifier, setIdentifier] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!identifier.trim()) {
      setError(`Please enter your ${loginMethod === 'employeeId' ? 'Employee ID' : 'Mobile Number'}`);
      return;
    }

    setIsLoading(true);
    setError('');
    console.log('Requesting password reset for:', identifier);

    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1500);
  };

  const handleClose = () => {
    setIdentifier('');
    setSuccess(false);
    setError('');
    onClose();
  };

  if (success) {
    return (
      <Modal visible={visible} onClose={handleClose} title="Check Your Email" size="md">
        <View style={styles.modalContent}>
          <Text style={[styles.successText, { color: theme.colors.success }]}>
            Password reset instructions have been sent to your registered email address.
          </Text>
          <Button variant="solid" size="lg" fullWidth onPress={handleClose}>
            <Text>Done</Text>
          </Button>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} onClose={handleClose} title="Forgot Password" size="md">
      <View style={styles.modalContent}>
        <Text style={[styles.infoText, { color: theme.colors.mutedForeground }]}>
          Enter your {loginMethod === 'employeeId' ? 'Employee ID' : 'Mobile Number'} and we will
          send you instructions to reset your password.
        </Text>

        <Input
          label={loginMethod === 'employeeId' ? 'Employee ID' : 'Mobile Number'}
          value={identifier}
          onChangeText={setIdentifier}
          placeholder={
            loginMethod === 'employeeId'
              ? 'Enter your employee ID'
              : 'Enter your mobile number'
          }
          keyboardType={loginMethod === 'mobile' ? 'phone-pad' : 'default'}
          error={error}
          testID="forgot-password-input"
        />

        <Button
          variant="solid"
          size="lg"
          fullWidth
          onPress={handleSubmit}
          loading={isLoading}
          testID="submit-forgot-password"
        >
          <Text>Reset Password</Text>
        </Button>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    gap: spacing.lg,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderRadius: borderRadius.md,
    padding: spacing.xs,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  toggleButtonActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
  },
  passwordToggle: {
    position: 'absolute',
    right: spacing.md,
    top: 36,
    padding: spacing.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: '#ffffff',
  },
  checkboxLabel: {
    fontSize: fontSize.sm,
  },
  linkText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    fontSize: fontSize.base,
    lineHeight: 24,
  },
  successText: {
    fontSize: fontSize.base,
    lineHeight: 24,
    textAlign: 'center',
  },
});
