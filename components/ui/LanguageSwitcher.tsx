import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Languages } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { Language } from '@/constants/translations';
import { fontSize, fontWeight, spacing, borderRadius } from '@/theme';
import { useTheme } from '@/contexts/ThemeContext';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const { theme } = useTheme();

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: t.languages.english },
    { code: 'hi', label: t.languages.hindi },
    { code: 'te', label: t.languages.telugu },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Languages size={20} color="#1e3a8a" />
      </View>
      <View style={styles.buttonsContainer}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            onPress={() => setLanguage(lang.code)}
            style={[
              styles.button,
              {
                backgroundColor:
                  language === lang.code
                    ? '#1e3a8a'
                    : theme.colors.card,
                borderColor:
                  language === lang.code
                    ? '#1e3a8a'
                    : theme.colors.border,
              },
            ]}
            testID={`language-${lang.code}`}
          >
            <Text
              style={[
                styles.buttonText,
                {
                  color:
                    language === lang.code
                      ? '#ffffff'
                      : theme.colors.cardForeground,
                },
              ]}
            >
              {lang.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(30, 58, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
    flex: 1,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
});
