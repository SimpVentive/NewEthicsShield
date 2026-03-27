export const colors = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1e3a8a',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
  success: {
    50: '#ecfdf5',
    100: '#d1fae5',
    200: '#a7f3d0',
    300: '#6ee7b7',
    400: '#34d399',
    500: '#10b981',
    600: '#059669',
    700: '#047857',
    800: '#065f46',
    900: '#064e3b',
  },
  error: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 40,
  xxl: 48,
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const fontWeight = {
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

export type Theme = {
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    success: string;
    successForeground: string;
    error: string;
    errorForeground: string;
    destructive: string;
    destructiveForeground: string;
    border: string;
    input: string;
    ring: string;
    muted: string;
    mutedForeground: string;
  };
  isHighContrast: boolean;
};

export const lightTheme: Theme = {
  colors: {
    background: '#ffffff',
    foreground: colors.neutral[900],
    card: '#ffffff',
    cardForeground: colors.neutral[900],
    primary: colors.primary[700],
    primaryForeground: '#ffffff',
    secondary: colors.secondary[500],
    secondaryForeground: '#ffffff',
    success: colors.success[500],
    successForeground: '#ffffff',
    error: colors.error[500],
    errorForeground: '#ffffff',
    destructive: colors.error[500],
    destructiveForeground: '#ffffff',
    border: colors.neutral[200],
    input: colors.neutral[300],
    ring: colors.primary[500],
    muted: colors.neutral[100],
    mutedForeground: colors.neutral[600],
  },
  isHighContrast: false,
};

export const highContrastTheme: Theme = {
  colors: {
    background: '#ffffff',
    foreground: '#000000',
    card: '#ffffff',
    cardForeground: '#000000',
    primary: colors.primary[900],
    primaryForeground: '#ffffff',
    secondary: colors.secondary[700],
    secondaryForeground: '#ffffff',
    success: colors.success[700],
    successForeground: '#ffffff',
    error: colors.error[700],
    errorForeground: '#ffffff',
    destructive: colors.error[700],
    destructiveForeground: '#ffffff',
    border: '#000000',
    input: '#000000',
    ring: colors.primary[900],
    muted: colors.neutral[200],
    mutedForeground: colors.neutral[900],
  },
  isHighContrast: true,
};
