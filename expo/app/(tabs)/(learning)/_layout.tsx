import { Stack } from 'expo-router';
import React from 'react';

export default function LearningLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="learning" 
        options={{ 
          headerShown: false,
        }} 
      />
    </Stack>
  );
}
