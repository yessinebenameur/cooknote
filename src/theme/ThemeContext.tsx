import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { mmkv } from '@/store/storage';
import {
  darkTheme,
  lightTheme,
  type AppTheme,
  type ThemeMode,
} from './tokens';

const THEME_STORAGE_KEY = 'cooknote-theme-mode';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredThemeMode(): ThemeMode | null {
  const stored = mmkv.getString(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return null;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(() => {
    const stored = readStoredThemeMode();
    if (stored) {
      return stored;
    }
    return systemColorScheme === 'dark' ? 'dark' : 'light';
  });

  const setThemeMode = useCallback((nextMode: ThemeMode): void => {
    setMode(nextMode);
    mmkv.set(THEME_STORAGE_KEY, nextMode);
  }, []);

  const toggleTheme = useCallback((): void => {
    setMode(current => {
      const next: ThemeMode = current === 'light' ? 'dark' : 'light';
      mmkv.set(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    return {
      theme: mode === 'dark' ? darkTheme : lightTheme,
      mode,
      toggleTheme,
      setThemeMode,
    };
  }, [mode, setThemeMode, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé à l’intérieur de ThemeProvider.');
  }
  return context;
}
