import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useAuthStore, useCurrentUser } from '@/store';
import { useTheme } from '@/theme';

export function ProfileScreen() {
  const { theme, mode, toggleTheme } = useTheme();
  const currentUser = useCurrentUser();
  const logout = useAuthStore(state => state.logout);

  return (
    <AppLayout
      title="Profil"
      subtitle={currentUser ? currentUser.email : 'Compte local'}
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.content, { gap: theme.spacing.md }]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
            },
          ]}>
          <AppText variant="subheading">
            {currentUser?.name ?? 'Utilisateur'}
          </AppText>
          <AppText variant="caption">
            Thème actuel : {mode === 'dark' ? 'Sombre' : 'Clair'}
          </AppText>
        </View>

        <AppButton
          title={
            mode === 'dark'
              ? 'Passer au thème clair'
              : 'Passer au thème sombre'
          }
          variant="secondary"
          onPress={toggleTheme}
        />
        <AppButton title="Se déconnecter" variant="danger" onPress={logout} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    gap: 4,
  },
});
