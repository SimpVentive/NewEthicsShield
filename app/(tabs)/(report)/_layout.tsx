import { Stack } from 'expo-router';
import React from 'react';

export default function ReportLayout() {
  return (
    <Stack>
      <Stack.Screen name="report-start" options={{ title: 'Report', headerShown: false }} />
      <Stack.Screen name="type" options={{ title: 'Complaint Type', headerShown: false }} />
      <Stack.Screen name="details" options={{ title: 'Complaint Details', headerShown: false }} />
      <Stack.Screen name="people" options={{ title: 'People Involved', headerShown: false }} />
      <Stack.Screen name="evidence" options={{ title: 'Evidence', headerShown: false }} />
      <Stack.Screen name="review" options={{ title: 'Review & Submit', headerShown: false }} />
    </Stack>
  );
}
