import React from 'react';
import { Tabs } from 'expo-router';
import { LayoutDashboard, FileText, BookOpen, Award, LogOut } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Platform } from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';

export default function TabsLayout() {
  const router = useRouter();
  const { t } = useLanguage();

  const handleLogout = () => {
    console.log('User logging out');
    router.replace('/');
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1e3a8a',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          paddingBottom: Platform.OS === 'ios' ? 4 : 4,
          paddingTop: 4,
          height: Platform.OS === 'ios' ? 68 : 60,
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          backgroundColor: '#ffffff',
        },
        tabBarLabelStyle: {
          fontSize: 10,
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
            <LayoutDashboard size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(report)"
        options={{
          title: t.tabs.report,
          tabBarIcon: ({ color }) => (
            <FileText size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(learning)"
        options={{
          title: t.tabs.learning,
          tabBarIcon: ({ color }) => (
            <BookOpen size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="(certification)"
        options={{
          title: t.tabs.certification,
          tabBarIcon: ({ color }) => (
            <Award size={20} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="logout"
        options={{
          title: t.tabs.logout,
          tabBarIcon: ({ color }) => (
            <LogOut size={20} color={color} />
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
