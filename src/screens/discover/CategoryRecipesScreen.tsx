import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryRecipesScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const { category } = route.params;

  return (
    <AppLayout
      title={CATEGORY_LABELS[category]}
      subtitle="Liste des recettes de la catégorie."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.content, { gap: theme.spacing.md }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Catégorie sélectionnée : {category}
        </AppText>
        <AppButton
          title="Voir le détail d'une recette"
          onPress={() =>
            navigation.navigate('RecipeDetail', { recipeId: 'recipe-05' })
          }
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
