import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { QRScannerModalScreen } from '@/screens/scanner/QRScannerModalScreen';
import { useAuthStore } from '@/store';
import { useTheme } from '@/theme';
import { AppTabs } from './AppTabs';
import { AuthStack } from './AuthStack';
import type { RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { theme } = useTheme();
  const currentUserId = useAuthStore(state => state.currentUserId);

  if (currentUserId === null) {
    return <AuthStack />;
  }

  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <RootStack.Screen
        name="MainTabs"
        component={AppTabs}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
      <RootStack.Screen
        name="QRScannerModal"
        component={QRScannerModalScreen}
        options={{
          presentation: 'modal',
          title: 'Scanner un QR code',
        }}
      />
    </RootStack.Navigator>
  );
}
