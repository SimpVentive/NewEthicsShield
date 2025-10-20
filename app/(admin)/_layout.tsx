import React from 'react';
import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="ceo-dashboard" />
      <Stack.Screen name="chro-dashboard" />
      <Stack.Screen name="legal-dashboard" />
      <Stack.Screen name="users" />
      <Stack.Screen name="cases" />
      <Stack.Screen name="communications" />
      <Stack.Screen name="documents" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="audit" />
    </Stack>
  );
}
