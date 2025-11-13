import { Stack } from 'expo-router';
import React from 'react';

export default function ReportLayout() {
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
          title: 'Report', 
          headerShown: true,
          headerBackVisible: false 
        }} 
      />
      <Stack.Screen 
        name="type" 
        options={{ 
          title: 'Select Type', 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="details" 
        options={{ 
          title: 'Details', 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="people" 
        options={{ 
          title: 'People Involved', 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="evidence" 
        options={{ 
          title: 'Evidence', 
          headerShown: true 
        }} 
      />
      <Stack.Screen 
        name="review" 
        options={{ 
          title: 'Review', 
          headerShown: true 
        }} 
      />
    </Stack>
  );
}
