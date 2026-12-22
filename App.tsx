import React, { useEffect, useMemo } from 'react';
import { StatusBar } from 'react-native';
import RNBootSplash from 'react-native-bootsplash';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator } from '@/navigation';
import { useStoresHydrated } from '@/store';
import { ThemeProvider, useTheme } from '@/theme';

function AppContent() {
  const { theme } = useTheme();
  const isHydrated = useStoresHydrated();

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const hideSplash = async (): Promise<void> => {
      try {
        await RNBootSplash.hide({ fade: true });
      } catch {
        // Ignore when native bootsplash is already hidden or not configured in dev.
      }
    };

    hideSplash().catch(() => undefined);
  }, [isHydrated]);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [theme]);

  if (!isHydrated) {
    return null;
  }

  return (
    <>
      <StatusBar
        barStyle={theme.isDark ? 'light-content' : 'dark-content'}
      />
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
