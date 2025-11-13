import { Stack } from 'expo-router';
import React from 'react';

export default function LearningLayout() {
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
        name="learning" 
        options={{ 
          title: 'Learning',
          headerBackVisible: false 
        }} 
      />
    </Stack>
  );
}
