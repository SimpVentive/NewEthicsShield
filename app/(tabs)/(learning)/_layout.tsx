import { Stack } from 'expo-router';
import React from 'react';

export default function LearningLayout() {
  return (
    <Stack>
      <Stack.Screen name="learning" options={{ title: 'Learning' }} />
    </Stack>
  );
}
