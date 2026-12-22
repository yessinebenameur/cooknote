import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

export function DiscoverHomeScreen({ navigation }: Props) {
  const { theme } = useTheme();

  return (
    <AppLayout
      title="Découvrir"
      subtitle="Recettes économiques et rapides pour tous les jours."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.actions, { gap: theme.spacing.md }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Écran temporaire prêt pour la navigation.
        </AppText>
        <AppButton
          title="Voir les plats"
          onPress={() =>
            navigation.navigate('CategoryRecipes', { category: 'plat' })
          }
        />
        <AppButton
          title="Ouvrir une recette"
          variant="secondary"
          onPress={() =>
            navigation.navigate('RecipeDetail', { recipeId: 'recipe-01' })
          }
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    flex: 1,
  },
});
