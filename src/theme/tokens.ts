export type ThemeMode = 'light' | 'dark';

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  card: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  errorSoft: string;
  inputBackground: string;
  tabBarBackground: string;
}

export const lightColors: ColorPalette = {
  background: '#FAF7F2',
  surface: '#FFFFFF',
  surfaceElevated: '#F3EDE4',
  card: '#FFFFFF',
  border: '#E5DDD1',
  textPrimary: '#211B16',
  textSecondary: '#665A4F',
  textInverse: '#FFFFFF',
  primary: '#D95D39',
  primaryPressed: '#B84828',
  primarySoft: '#FBEAE4',
  accent: '#4F772D',
  success: '#3B7A57',
  warning: '#C98A1C',
  error: '#C0392B',
  errorSoft: '#FDECEA',
  inputBackground: '#FFFFFF',
  tabBarBackground: '#FFFFFF',
};

export const darkColors: ColorPalette = {
  background: '#171412',
  surface: '#221E1B',
  surfaceElevated: '#2D2723',
  card: '#221E1B',
  border: '#3A322D',
  textPrimary: '#F7F1E9',
  textSecondary: '#B5A99D',
  textInverse: '#171412',
  primary: '#EB7552',
  primaryPressed: '#D95D39',
  primarySoft: '#3B251E',
  accent: '#8AB160',
  success: '#63B387',
  warning: '#E5AC42',
  error: '#E56B5E',
  errorSoft: '#3C201D',
  inputBackground: '#26211E',
  tabBarBackground: '#1E1A17',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const typography = {
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
  },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
  },
  subheading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
} as const;

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  isDark: false,
  colors: lightColors,
  spacing,
  radius,
  typography,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  isDark: true,
  colors: darkColors,
  spacing,
  radius,
  typography,
};
