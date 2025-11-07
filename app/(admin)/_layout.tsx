import React from 'react';
import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

export default function AdminLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#ffffff" />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen name="admin-dashboard" options={{ headerShown: false }} />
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
