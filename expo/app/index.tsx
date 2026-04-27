import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable,Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { 
  Lock, 
  Users, 
  ShoppingBag, 
  UserX, 
  Package,
  CheckCircle,
  Eye,
  Clock,
  FileText,
  GraduationCap
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { EmployeeAuthModal } from '@/components/auth/EmployeeAuthModal';
import { OTPAuthModal } from '@/components/auth/OTPAuthModal';
import { useAuth } from '@/hooks/auth-store';

type UserRole = 'employee' | 'contractor' | 'customer' | 'ex-employee' | 'supplier';

const roleConfig = {
  employee: {
    title: 'Employee',
    icon: Users,
    description: 'Secure password login',
    color: '#1e3a8a',
  },
  contractor: {
    title: 'Contractor',
    icon: ShoppingBag,
    description: 'Quick OTP access',
    color: '#2563eb',
  },
  customer: {
    title: 'Customer',
    icon: ShoppingBag,
    description: 'Quick OTP access',
    color: '#3b82f6',
  },
  'ex-employee': {
    title: 'Ex-Employee',
    icon: UserX,
    description: 'Quick OTP access',
    color: '#60a5fa',
  },
  supplier: {
    title: 'Supplier',
    icon: Package,
    description: 'Quick OTP access',
    color: '#93c5fd',
  },
} as const;

const trustBadges = [
  { icon: Lock, text: '256-bit Encryption' },
  { icon: CheckCircle, text: 'ISO 27001 Certified' },
  { icon: Eye, text: 'Anonymous Reporting' },
  { icon: Clock, text: '24/7 Support' },
];

export default function LandingScreen() {
  
  const { isAuthenticated,user,isLoading,setLoginIntent,loginIntent  } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [employeeModalVisible, setEmployeeModalVisible] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [showRoleSelection, setShowRoleSelection] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'complaint' | 'awareness' | null>(null);
  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && user?.role === 'admin') {
      router.replace('/admin-dashboard');
      return;
    }
    console.log(loginIntent);
    if (isAuthenticated && user?.role === 'user') {
      if (loginIntent === 'awareness' || selectedAction === 'awareness') {
        router.replace('/(tabs)/(learning)/learning'); // ✅ FIXED
      } else {
        router.replace('/welcome');
      }
    }
  }, [isLoading, isAuthenticated, user, loginIntent]);
  /*const handleRaiseComplaint = () => {
    console.log('Raise complaint clicked');
    setShowRoleSelection(true);
  };

  const handleAwareness = () => {
    console.log('Awareness clicked');
    router.push('/(tabs)/(learning)/learning' as any);
  };*/

  const handleRaiseComplaint = () => {
    setSelectedAction('complaint');
    setLoginIntent('complaint');
    setShowRoleSelection(true);
  };

  const handleAwareness = () => {
    setSelectedAction('awareness');
    setLoginIntent('awareness');
    setShowRoleSelection(true);
  };

  const handleRoleSelect = (role: UserRole) => {
    console.log('Role selected:', role);
    setSelectedRole(role);
    if (role === 'employee') {
      setEmployeeModalVisible(true);
    } else {
      setOtpModalVisible(true);
    }
  };

  const handleEmployeeClose = () => {
    setEmployeeModalVisible(false);
    setSelectedRole(null);
  };

  const handleOtpClose = () => {
    setOtpModalVisible(false);
    setSelectedRole(null);
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#1e3a8a',
      }}
      edges={['top', 'bottom']}
    >
    <View style={[styles.container, { backgroundColor: '#1e3a8a' }]}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Image 
              source={require('../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            </View>
            <Text style={styles.title}>Aparna EthicsShield</Text>
            <Text style={styles.subtitle}>
              Confidential Ethics Reporting Platform
            </Text>
          </View>

          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>
              Your Voice Matters.{'\n'}Your Identity Protected.
            </Text>
            <Text style={styles.heroDescription}>
              Report concerns safely and confidentially. We protect whistleblowers
              while ensuring every report reaches the right people.
            </Text>
          </View>

          <View style={styles.trustBadges}>
            {trustBadges.map((badge, index) => {
              const Icon = badge.icon;
              return (
                <View key={index} style={styles.badge}>
                  <Icon size={20} color="#ffffff" />
                  <Text style={styles.badgeText}>{badge.text}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.actionButtons}>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.complaintButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleRaiseComplaint}
              testID="raise-complaint-button"
            >
              <View style={styles.actionButtonIcon}>
                <FileText size={28} color="#ffffff" strokeWidth={2} />
              </View>
              <Text style={styles.actionButtonTitle}>Raise a{'\n'}Complaint</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.awarenessButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleAwareness}
              testID="awareness-button"
            >
              <View style={styles.actionButtonIcon}>
                <GraduationCap size={28} color="#ffffff" strokeWidth={2} />
              </View>
              <Text style={styles.actionButtonTitle}>Awareness</Text>
            </Pressable>
            {/* <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.awarenessButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={handleAwareness}
              testID="awareness-button"
            >
              <View style={styles.actionButtonIcon}>
                <GraduationCap size={28} color="#ffffff" strokeWidth={2} />
              </View>
              <Text style={styles.actionButtonTitle}>Awareness</Text>
            </Pressable> */}
          </View>
        </View>

        {showRoleSelection && (
          <View style={styles.authSection}>
            <Text style={styles.authTitle}>Select Your Role to Continue</Text>
            <Text style={styles.authDescription}>
              Choose the option that best describes your relationship with the organization
            </Text>

            <View style={styles.roleCards}>
              {(Object.keys(roleConfig) as UserRole[]).map((role) => {
                const config = roleConfig[role];
                const Icon = config.icon;
                return (
                  <Card
                    key={role}
                    elevation="lg"
                    onPress={() => handleRoleSelect(role)}
                    style={styles.roleCard}
                    testID={`role-card-${role}`}
                  >
                    <View style={styles.roleCardContent}>
                      <View
                        style={[
                          styles.roleIconContainer,
                          { backgroundColor: config.color },
                        ]}
                      >
                        <Icon size={28} color="#ffffff" />
                      </View>
                      <View style={styles.roleTextContent}>
                        <Text
                          style={[
                            styles.roleTitle,
                            {
                              color: theme.colors.cardForeground,
                              fontWeight: fontWeight.bold,
                            },
                          ]}
                        >
                          {config.title}
                        </Text>
                        <Text
                          style={[
                            styles.roleDescription,
                            { color: theme.colors.mutedForeground },
                          ]}
                        >
                          {config.description}
                        </Text>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <View style={styles.footerLinks}>
            <Pressable
              onPress={() => router.push('/admin-login' as any)}
              style={styles.adminLink}
              testID="admin-portal-link"
            >
              <Text style={styles.adminLinkText}>
                Administrator Portal →
              </Text>
            </Pressable>
            
            {/* <Pressable
              onPress={() => router.push('/test-connection')}
              style={[styles.adminLink, styles.testConnectionLink]}
              testID="test-connection-link"
            >
              <Activity size={16} color="#059669" />
              <Text style={[styles.adminLinkText, { color: '#059669' }]}>
                Test Connection
              </Text>
            </Pressable> */}
          </View>
          <Text style={styles.footerText}>
            © 2025 EthicsShield. All rights reserved.
          </Text>
          <Text style={styles.footerText}>
            Secure · Confidential · Trusted
          </Text>
        </View>
      </ScrollView>

     
        <EmployeeAuthModal
          visible={employeeModalVisible}
          onClose={handleEmployeeClose}
          action={selectedAction}
        />
        {selectedRole && selectedRole !== 'employee' && (
          <OTPAuthModal
            visible={otpModalVisible}
            onClose={handleOtpClose}
            role={selectedRole}
            roleTitle={roleConfig[selectedRole].title}
            action={selectedAction}
          />
        )}
      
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
    paddingBottom: spacing.xl,
  },
  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    alignItems: 'center',
    gap: spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    gap: spacing.md,
    width: '100%',
  },
  logoCircle: {
    width: 100,
    height: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 0,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  title: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold as any,
    color: '#ffffff',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSize.base,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: fontWeight.medium as any,
  },
  heroContent: {
    alignItems: 'center',
    gap: spacing.md,
    maxWidth: 600,
  },
  heroTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 32,
  },
  heroDescription: {
    fontSize: fontSize.base,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.md,
  },
  trustBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  badgeText: {
    fontSize: fontSize.sm,
    color: '#ffffff',
    fontWeight: fontWeight.medium as any,
  },
  authSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: borderRadius.xl * 2,
    borderTopRightRadius: borderRadius.xl * 2,
    gap: spacing.md,
  },
  authTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    color: '#1e3a8a',
    textAlign: 'center',
  },
  authDescription: {
    fontSize: fontSize.base,
    color: '#525252',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  roleCards: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  roleCard: {
    width: '100%',
  },
  roleCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  roleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleTextContent: {
    flex: 1,
    gap: spacing.xs,
  },
  roleTitle: {
    fontSize: fontSize.lg,
  },
  roleDescription: {
    fontSize: fontSize.sm,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#ffffff',
  },
  footerLinks: {
    width: '100%',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: '#7c3aed10',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#7c3aed30',
  },
  testConnectionLink: {
    backgroundColor: '#05966910',
    borderColor: '#05966930',
  },
  adminLinkText: {
    fontSize: fontSize.base,
    color: '#7c3aed',
    fontWeight: fontWeight.semibold as any,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: '#737373',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    paddingHorizontal: spacing.md,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    borderRadius: borderRadius.xl,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  complaintButton: {
    backgroundColor: '#dc2626',
  },
  awarenessButton: {
    backgroundColor: '#059669',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  actionButtonIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold as any,
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 20,
  },
});
