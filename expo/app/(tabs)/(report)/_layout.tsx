import { useLanguage } from '@/contexts/LanguageContext';
import { Stack } from 'expo-router';
import React from 'react';

export default function ReportLayout() {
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
        name="report-start" 
        options={{ 
          title: t.report.report, 
          headerShown: true,
          headerBackVisible: false 
        }} 
      />
      <Stack.Screen 
        name="type" 
        options={{ 
          title: t.report.selectType, 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="details" 
        options={{ 
          title: t.report.details, 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="people" 
        options={{ 
          title: t.report.peopleInvolved, 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="evidence" 
        options={{ 
          title: t.report.evidence, 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="review" 
        options={{ 
          title: t.report.review, 
          headerShown: true 
        }} 
      />
    </Stack>
  );
}
