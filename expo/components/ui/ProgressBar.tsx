import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import Colors from '@/constants/colors';

interface ProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  showPercentage?: boolean;
  color?: string;
  backgroundColor?: string;
  testID?: string;
}

export default function ProgressBar({
  progress,
  height = 8,
  showPercentage = false,
  color = Colors.primary.main,
  backgroundColor = Colors.divider,
  testID,
}: ProgressBarProps) {
  // Ensure progress is between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const percentage = Math.round(clampedProgress * 100);

  return (
    <View style={styles.container} testID={testID}>
      <View 
        style={[
          styles.progressBackground, 
          { 
            height, 
            backgroundColor 
          }
        ]}
      >
        <View 
          style={[
            styles.progressFill, 
            { 
              width: `${percentage}%`, 
              height, 
              backgroundColor: color 
            }
          ]}
        />
      </View>
      {showPercentage && (
        <Text style={styles.percentageText}>{percentage}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBackground: {
    flex: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: 4,
  },
  percentageText: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: '500',
    color: Colors.text.secondary,
  },
});