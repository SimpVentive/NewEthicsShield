import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { lightTheme, highContrastTheme, type Theme } from '@/theme';

const THEME_STORAGE_KEY = '@ethicsshield/high_contrast';

export const [ThemeProvider, useTheme] = createContextHook(() => {
  const [theme, setTheme] = useState<Theme>(lightTheme);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'true') {
        setTheme(highContrastTheme);
      }
    } catch (error) {
      console.error('Failed to load theme preference:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleHighContrast = useCallback(async () => {
    const newTheme = theme.isHighContrast ? lightTheme : highContrastTheme;
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, String(newTheme.isHighContrast));
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  }, [theme.isHighContrast]);

  return useMemo(
    () => ({
      theme,
      toggleHighContrast,
      isLoading,
    }),
    [theme, toggleHighContrast, isLoading]
  );
});
