import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';

import { AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/theme';

type RecipeDetailRoute = RouteProp<
  { RecipeDetail: { recipeId: string } },
  'RecipeDetail'
>;

interface Props {
  route: RecipeDetailRoute;
}

export function RecipeDetailScreen({ route }: Props) {
  const { theme } = useTheme();
  const { recipeId } = route.params;

  return (
    <AppLayout
      title="Détail recette"
      subtitle="Aperçu temporaire de la fiche recette."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.content, { gap: theme.spacing.sm }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Identifiant de la recette : {recipeId}
        </AppText>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
