import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import {
  useAuthStore,
  useCurrentUser,
  useJournalAverageRating,
  useJournalStore,
  useRecipesStore,
  useUserCustomRecipes,
  useUserFavorites,
} from '@/store';
import { useTheme } from '@/theme';

interface StatTileProps {
  label: string;
  value: string;
}

function StatTile({ label, value }: StatTileProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.statTile,
        {
          backgroundColor: theme.colors.surfaceElevated,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
        },
      ]}>
      <AppText variant="heading" color={theme.colors.primary}>
        {value}
      </AppText>
      <AppText variant="caption" align="center">
        {label}
      </AppText>
    </View>
  );
}

export function ProfileScreen() {
  const { theme, mode, toggleTheme } = useTheme();
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const logout = useAuthStore(state => state.logout);
  const { simulateErrors, toggleSimulateErrors } = useRecipesStore(
    useShallow(state => ({
      simulateErrors: state.simulateErrors,
      toggleSimulateErrors: state.toggleSimulateErrors,
    })),
  );
  const favorites = useUserFavorites(userId);
  const customRecipes = useUserCustomRecipes(userId);
  const cookedCount = useJournalStore(state =>
    userId ? (state.entriesByUser[userId] ?? []).length : 0,
  );
  const averageRating = useJournalAverageRating(userId);

  return (
    <AppLayout
      title={currentUser?.name ?? 'Utilisateur'}
      subtitle={currentUser?.email ?? 'Compte local'}
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.content, { gap: theme.spacing.lg }]}>
        <View style={styles.section}>
          <AppText variant="subheading">Statistiques</AppText>
          <View style={styles.statsGrid}>
            <StatTile label="Favoris" value={String(favorites.length)} />
            <StatTile
              label="Recettes créées"
              value={String(customRecipes.length)}
            />
          </View>
          <View style={styles.statsGrid}>
            <StatTile label="Plats réalisés" value={String(cookedCount)} />
            <StatTile
              label="Note moyenne"
              value={averageRating !== null ? `${averageRating} / 5` : '—'}
            />
          </View>
        </View>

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
          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <AppText variant="subheading">Thème sombre</AppText>
              <AppText variant="caption">
                Thème actuel : {mode === 'dark' ? 'Sombre' : 'Clair'}
              </AppText>
            </View>
            <Switch
              accessibilityLabel="Basculer le thème sombre"
              value={mode === 'dark'}
              onValueChange={toggleTheme}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primary,
              }}
              thumbColor={theme.colors.surface}
            />
          </View>

          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />

          <View style={styles.toggleRow}>
            <View style={styles.toggleLabel}>
              <AppText variant="subheading">Simuler des erreurs</AppText>
              <AppText variant="caption">
                Mode dev : fait échouer 1 requête sur 3 du catalogue.
              </AppText>
            </View>
            <Switch
              accessibilityLabel="Activer la simulation d'erreurs"
              value={simulateErrors}
              onValueChange={toggleSimulateErrors}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.warning,
              }}
              thumbColor={theme.colors.surface}
            />
          </View>
        </View>

        <AppButton title="Déconnexion" variant="danger" onPress={logout} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 24,
  },
  section: {
    gap: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  card: {
    borderWidth: 1,
    gap: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleLabel: {
    flex: 1,
    gap: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
});
