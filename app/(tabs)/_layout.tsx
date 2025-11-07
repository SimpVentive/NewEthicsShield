import React from 'react';
import { Tabs } from 'expo-router';
import { LayoutDashboard, FileText, BookOpen, Award, LogOut } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Platform, Dimensions } from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/auth-store';

export default function TabsLayout() {
  const { logout } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const windowWidth = Dimensions.get('window').width;

  const handleLogout = () => {
    console.log('User logging out');
    logout();
    router.replace('/');
  };

  const iconSize = windowWidth < 375 ? 18 : 20;
  const labelFontSize = windowWidth < 375 ? 9 : 10;
  const tabBarHeight = Platform.OS === 'ios' ? (windowWidth < 375 ? 64 : 68) : (windowWidth < 375 ? 56 : 60);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1e3a8a',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          paddingBottom: Platform.OS === 'ios' ? 4 : 4,
          paddingTop: 4,
          height: tabBarHeight,
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          backgroundColor: '#ffffff',
        },
        tabBarLabelStyle: {
          fontSize: labelFontSize,
          fontWeight: '600' as any,
          marginBottom: Platform.OS === 'ios' ? 2 : 4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="(dashboard)"
        options={{
          title: t.tabs.dashboard,
          tabBarIcon: ({ color }) => (
            <LayoutDashboard size={iconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(report)"
        options={{
          title: t.tabs.report,
          tabBarIcon: ({ color }) => (
            <FileText size={iconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(learning)"
        options={{
          title: t.tabs.learning,
          tabBarIcon: ({ color }) => (
            <BookOpen size={iconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(certification)"
        options={{
          title: t.tabs.certification,
          tabBarIcon: ({ color }) => (
            <Award size={iconSize} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="logout"
        options={{
          title: t.tabs.logout,
          tabBarIcon: ({ color }) => (
            <LogOut size={iconSize} color={color} />
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            handleLogout();
          },
        }}
      />
    </Tabs>
  );
}
