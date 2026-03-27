import { useLanguage } from '@/contexts/LanguageContext';
import { Stack } from 'expo-router';
import React from 'react';

export default function DashboardLayout() {
  const { t } = useLanguage();
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#ffffff',
        },
        headerTintColor: '#1e3a8a',
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          title: t.tabs.dashboard,
          headerBackVisible: false 
        }} 
      />
    </Stack>
  );
}
