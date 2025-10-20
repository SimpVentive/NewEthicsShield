import { Stack } from 'expo-router';
import React from 'react';

export default function CertificationLayout() {
  return (
    <Stack>
      <Stack.Screen name="certification" options={{ title: 'Certification' }} />
    </Stack>
  );
}
