import React from 'react';
import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1e3a8a',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerBackTitle: 'Back',
        
        // 💥 FIX OVERLAP
        contentStyle: {
          margin:0,
          paddingTop:0,
          paddingBottom: 60,
        },
      }}
    >
      <Stack.Screen 
        name="admin-dashboard"
        options={{
          title: 'Admin Dashboard',
          headerShown: true,
          headerBackVisible: false,
        }}
      />
      <Stack.Screen name="ceo-dashboard" options={{ title: 'CEO Dashboard', headerShown: true }} />
      <Stack.Screen name="chro-dashboard" options={{ title: 'CHRO Dashboard', headerShown: true }} />
      <Stack.Screen name="legal-dashboard" options={{ title: 'Legal Dashboard', headerShown: true }} />
      <Stack.Screen name="users" options={{ title: 'Users', headerShown: true }} />
      <Stack.Screen name="cases" options={{ title: 'Cases', headerShown: true }} />
      <Stack.Screen name="case-detail" options={{ title: 'Case Details', headerShown: true }} />
      <Stack.Screen name="complaints-detail" options={{ title: 'Complaint Details', headerShown: true }} />
      <Stack.Screen name="communications" options={{ title: 'Communications', headerShown: true }} />
      <Stack.Screen name="documents" options={{ title: 'Documents', headerShown: true }} />
      <Stack.Screen name="reports" options={{ title: 'Reports', headerShown: true }} />
      <Stack.Screen name="audit" options={{ title: 'Audit Log', headerShown: true }} />
      <Stack.Screen name="policies" options={{ title: 'Policy Management', headerShown: true }} />
      <Stack.Screen name="certificate-settings" options={{ title: 'Certificate Settings', headerShown: true }} />
      <Stack.Screen name="breach-alerts" options={{ title: 'Breach Alerts', headerShown: true }} />
      <Stack.Screen name="access-logs" options={{ title: 'Access Logs', headerShown: true }} />
      <Stack.Screen name="emergency-escalations" options={{ title: 'Emergency Escalations', headerShown: true }} />
      <Stack.Screen name="retaliation-protection" options={{ title: 'Retaliation Protection', headerShown: true }} />
      <Stack.Screen name="risk-config" options={{ title: 'Risk Scoring Config', headerShown: true }} />
    </Stack>
  );
}
