import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CheckCircle, Phone } from 'lucide-react-native';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { trpc } from '@/lib/trpc';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '@/hooks/auth-store';

type RoleType = 'contractor' | 'customer' | 'ex-employee' | 'supplier';

type OTPAuthModalProps = {
  visible: boolean;
  onClose: () => void;
  role: RoleType;
  roleTitle: string;
  action: 'complaint' | 'awareness' | null;
};

const COUNTRY_CODES = [
  { code: '+1', country: 'US' },
  { code: '+44', country: 'UK' },
  { code: '+91', country: 'IN' },
  { code: '+86', country: 'CN' },
  { code: '+81', country: 'JP' },
];

export function OTPAuthModal({ visible, onClose, role, roleTitle, action }: OTPAuthModalProps) {
  const { theme } = useTheme();
  const { roleData } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp' | 'success'>('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [employeeId, setEmployeeId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [showCountryCodes, setShowCountryCodes] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const otpInputRefs = useRef<(TextInput | null)[]>([]);
  const successScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  useEffect(() => {
    if (step === 'success') {
      Animated.sequence([
        Animated.timing(successScale, {
          toValue: 1.2,
          duration: 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(successScale, {
          toValue: 1,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
      handleClose();
      //router.push('/welcome' as any);
      /*if (action === 'awareness') {
          router.push('/learning' as any);
      } else {
          router.push('/welcome' as any);
      }*/
      /*setTimeout(() => {
        handleClose();
        router.push('/welcome' as any);
      }, 2000);*/
    }
  }, [step, router]);

  const validateLogin = () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    /*if (!employeeId.trim()) {
      setError('Employee ID is required');
      return false;
    }*/
    if (!cleanPhone) {
      setError('Phone number is required');
      return false;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid phone number');
      return false;
    }
    return true;
  };

  const createVerifyOTPMutation = trpc.auth.verifyOTP.useMutation({
      onSuccess: async (data) => {
        //console.log('OTP verification successful:', data);
        //await AsyncStorage.setItem('user', JSON.stringify(data.user));
        //await AsyncStorage.setItem('token', data.token);
        await roleData(data);
        setIsLoading(false);
        setStep('success');
      },
      onError: (error) => {
        console.error('OTP verification failed:', error);
        setIsLoading(false);
        
        // Parse the error message to be user-friendly
        let errorMessage = 'Invalid OTP. Please try again.';
        
        if (error.message) {
          if (error.message.includes('JSON') || error.message.includes('Unexpected character')) {
            errorMessage = 'Server connection error. Please try again.';
          } else if (error.message.includes('expired') || error.message.includes('Expired')) {
            errorMessage = 'OTP expired. Please request a new one.';
          } else if (error.message.includes('used') || error.message.includes('already')) {
            errorMessage = 'OTP already used. Please request a new one.';
          } else if (error.message.includes('too many') || error.message.includes('Too many')) {
            errorMessage = 'Too many failed attempts. Please request a new OTP.';
          } else if (error.message.includes('Network') || error.message.includes('fetch')) {
            errorMessage = 'Network error. Please check your internet connection.';
          } else {
            errorMessage = error.message;
          }
        }
        
        setError(errorMessage);
      },
    });

  const createSendOTPMutation = trpc.auth.sendOTP.useMutation({
      onSuccess: (data) => {
        console.log('Data successful:', data);
        setSessionId(data.sessionId);
        setIsLoading(false);
        setStep('otp');
        setResendTimer(60);
        otpInputRefs.current[0]?.focus();
      },
      onError: (error) => {
        console.error('Send OTP failed:', error);
        setIsLoading(false);
        
        // Parse the error message to be user-friendly
        let errorMessage = 'Invalid credentials. Please try again.';
        
        if (error.message) {
          if (error.message.includes('JSON') || error.message.includes('Unexpected character')) {
            errorMessage = 'Server connection error. Please check your internet and try again.';
          } else if (error.message.includes('not found') || error.message.includes('No active user')) {
            errorMessage = 'No user found with this Employee ID and phone number.';
          } else if (error.message.includes('Network') || error.message.includes('fetch')) {
            errorMessage = 'Network error. Please check your internet connection.';
          } else {
            errorMessage = error.message;
          }
        }
        
        setError(errorMessage);
      },
    });
  const handleSendOTP = async () => {
    setError('');
    
    if (!validateLogin()) {
      return;
    }

    setIsLoading(true);
    console.log('Sending OTP to:', countryCode + phoneNumber, 'EMP ID:', employeeId);
    createSendOTPMutation.mutate({
      countryCode,
      phoneNumber,
      employeeId,
      role,
    });
  }

  const handleOTPChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((digit) => digit !== '') && index === 5) {
      handleVerifyOTP(newOtp.join(''));
    }
  };

  const handleOTPKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOTP = async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    
    if (code.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setIsLoading(true);
    console.log('Verifying OTP:', code, 'for role:', role);
    createVerifyOTPMutation.mutate({
      sessionId: sessionId,
      otp: code,
      role,
      employeeId,
    });
    /*setTimeout(() => {
      setIsLoading(false);
      setStep('success');
    }, 1500);*/
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;

    setIsLoading(true);
    console.log('Resending OTP to:', countryCode + phoneNumber);

    setTimeout(() => {
      setIsLoading(false);
      setResendTimer(60);
      setOtp(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    }, 1000);
  };

  const handleClose = () => {
    setStep('phone');
    setPhoneNumber('');
    setOtp(['', '', '', '', '', '']);
    setError('');
    setResendTimer(0);
    onClose();
  };

  if (step === 'success') {
    return (
      <Modal visible={visible} onClose={handleClose} title="Success" size="md">
        <View style={styles.successContainer}>
          <Animated.View style={{ transform: [{ scale: successScale }] }}>
            <View style={[styles.successIcon, { backgroundColor: theme.colors.success }]}>
              <CheckCircle size={60} color="#ffffff" />
            </View>
          </Animated.View>
          <Text style={[styles.successTitle, { color: theme.colors.foreground }]}>
            Login Successful!
          </Text>
          <Text style={[styles.successText, { color: theme.colors.mutedForeground }]}>
            Welcome back, {roleTitle}
          </Text>
        </View>
      </Modal>
    );
  }

  if (step === 'otp') {
    return (
      <Modal visible={visible} onClose={handleClose} title="Enter OTP" size="md">
        <View style={styles.modalContent}>
          <Text style={[styles.infoText, { color: theme.colors.mutedForeground }]}>
            We sent a 6-digit code to
          </Text>
          <Text style={[styles.phoneDisplay, { color: theme.colors.foreground }]}>
            {countryCode} {phoneNumber}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  otpInputRefs.current[index] = ref;
                }}
                style={[
                  styles.otpInput,
                  {
                    borderColor: digit
                      ? theme.colors.primary
                      : error
                      ? theme.colors.error
                      : theme.colors.input,
                    backgroundColor: theme.colors.background,
                    color: theme.colors.foreground,
                    borderWidth: theme.isHighContrast ? 2 : 1,
                  },
                ]}
                value={digit}
                onChangeText={(value) => handleOTPChange(index, value)}
                onKeyPress={({ nativeEvent }) =>
                  handleOTPKeyPress(index, nativeEvent.key)
                }
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                testID={`otp-input-${index}`}
              />
            ))}
          </View>

          {error && (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {error}
            </Text>
          )}

          <Button
            variant="solid"
            size="lg"
            fullWidth
            onPress={() => handleVerifyOTP()}
            loading={isLoading}
            disabled={otp.some((digit) => !digit)}
            testID="verify-otp-button"
          >
            <Text>Verify & Continue</Text>
          </Button>

          <View style={styles.resendContainer}>
            {resendTimer > 0 ? (
              <Text style={[styles.resendTimer, { color: theme.colors.mutedForeground }]}>
                Resend code in {resendTimer}s
              </Text>
            ) : (
              <Pressable onPress={handleResendOTP} testID="resend-otp-button">
                <Text style={[styles.resendLink, { color: theme.colors.primary }]}>
                  Resend OTP
                </Text>
              </Pressable>
            )}
          </View>

          <Pressable onPress={() => setStep('phone')}>
            <Text style={[styles.linkText, { color: theme.colors.primary }]}>
              Change Phone Number
            </Text>
          </Pressable>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      onClose={handleClose}
      title={`${roleTitle} Login`}
      size="md"
    >
      <View style={styles.modalContent}>
        <View style={styles.iconHeader}>
          <View style={[styles.iconCircle, { backgroundColor: theme.colors.primary }]}>
            <Phone size={32} color="#ffffff" />
          </View>
          <Text style={[styles.headerText, { color: theme.colors.foreground }]}>
            Verify Your Identity
          </Text>
          <Text style={[styles.subHeaderText, { color: theme.colors.mutedForeground }]}>
            Enter your phone number to receive a one-time password
          </Text>
        </View>

        {/* <View>
          <Text
            style={[
              styles.label,
              {
                color: theme.colors.foreground,
                fontWeight: fontWeight.medium as any,
              },
            ]}
          >
            Employee ID
          </Text>
          <TextInput
            style={[
              styles.phoneInput,
              {
                borderColor: error ? theme.colors.error : theme.colors.input,
                backgroundColor: theme.colors.background,
                color: theme.colors.foreground,
                borderWidth: theme.isHighContrast ? 2 : 1,
              },
            ]}
            value={employeeId}
            onChangeText={setEmployeeId}
            placeholder="Enter Employee ID"
            placeholderTextColor={theme.colors.mutedForeground}
            autoCapitalize="characters"
            testID="employee-id-input"
          />
        </View> */}

        <View>
          <Text
            style={[
              styles.label,
              {
                color: theme.colors.foreground,
                fontWeight: fontWeight.medium as any,
              },
            ]}
          >
            Phone Number
          </Text>
          <View style={styles.phoneInputContainer}>
            <Pressable
              style={[
                styles.countryCodeButton,
                {
                  borderColor: theme.colors.input,
                  backgroundColor: theme.colors.background,
                },
              ]}
              onPress={() => setShowCountryCodes(!showCountryCodes)}
              testID="country-code-selector"
            >
              <Text
                style={[
                  styles.countryCodeText,
                  { color: theme.colors.foreground },
                ]}
              >
                {countryCode}
              </Text>
            </Pressable>
            <TextInput
              style={[
                styles.phoneInput,
                {
                  borderColor: error ? theme.colors.error : theme.colors.input,
                  backgroundColor: theme.colors.background,
                  color: theme.colors.foreground,
                  borderWidth: theme.isHighContrast ? 2 : 1,
                },
              ]}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="(555) 000-0000"
              placeholderTextColor={theme.colors.mutedForeground}
              keyboardType="phone-pad"
              testID="phone-number-input"
            />
          </View>

          {showCountryCodes && (
            <View
              style={[
                styles.countryCodesList,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              {COUNTRY_CODES.map((item) => (
                <Pressable
                  key={item.code}
                  style={styles.countryCodeItem}
                  onPress={() => {
                    setCountryCode(item.code);
                    setShowCountryCodes(false);
                  }}
                  testID={`country-code-${item.code}`}
                >
                  <Text style={[styles.countryCodeItemText, { color: theme.colors.foreground }]}>
                    {item.country} ({item.code})
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {error && (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {error}
            </Text>
          )}
        </View>

        <Button
          variant="solid"
          size="lg"
          fullWidth
          onPress={handleSendOTP}
          loading={isLoading}
          testID="send-otp-button"
        >
          <Text>Send OTP</Text>
        </Button>

        <Text style={[styles.privacyText, { color: theme.colors.mutedForeground }]}>
          By continuing, you agree to receive SMS messages for verification purposes.
          Standard rates may apply.
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    gap: spacing.lg,
  },
  iconHeader: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
  },
  subHeaderText: {
    fontSize: fontSize.base,
    textAlign: 'center',
    lineHeight: 22,
  },
  label: {
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  countryCodeButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minWidth: 70,
  },
  countryCodeText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    textAlign: 'center',
  },
  phoneInput: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    fontSize: fontSize.base,
    minHeight: 48,
  },
  countryCodesList: {
    marginTop: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  countryCodeItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  countryCodeItemText: {
    fontSize: fontSize.base,
  },
  infoText: {
    fontSize: fontSize.base,
    textAlign: 'center',
  },
  phoneDisplay: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  otpInput: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
    maxWidth: 56,
  },
  errorText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  resendContainer: {
    alignItems: 'center',
  },
  resendTimer: {
    fontSize: fontSize.sm,
  },
  resendLink: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold as any,
  },
  linkText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
    textAlign: 'center',
  },
  privacyText: {
    fontSize: fontSize.xs,
    lineHeight: 18,
    textAlign: 'center',
  },
  successContainer: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  successIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
  },
  successText: {
    fontSize: fontSize.base,
  },
});
