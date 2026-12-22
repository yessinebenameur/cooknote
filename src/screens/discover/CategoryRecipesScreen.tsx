import React, { useEffect } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';

import {
  EmptyState,
  ErrorState,
  LoadingState,
  RecipeCard,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, type Recipe } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CategoryRecipes'>;

export function CategoryRecipesScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const { category } = route.params;

  const { recipes, status, error, loadByCategory } = useRecipesStore(
    useShallow(state => ({
      recipes: state.categoryRecipes[category],
      status: state.categoryStatus,
      error: state.categoryError,
      loadByCategory: state.loadByCategory,
    })),
  );

  useEffect(() => {
    loadByCategory(category).catch(() => undefined);
  }, [category, loadByCategory]);

  const renderRecipe = ({ item }: ListRenderItemInfo<Recipe>) => (
    <View style={styles.itemWrapper}>
      <RecipeCard
        recipe={item}
        onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
      />
    </View>
  );

  if (status === 'loading' && (!recipes || recipes.length === 0)) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <LoadingState
          message={`Chargement des recettes ${CATEGORY_LABELS[category].toLowerCase()}...`}
        />
      </AppLayout>
    );
  }

  if (status === 'error' && (!recipes || recipes.length === 0)) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <ErrorState
          message={error ?? 'Impossible de charger cette catégorie.'}
          onRetry={() => {
            loadByCategory(category).catch(() => undefined);
          }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      scrollable={false}
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.screenPadding}>
      <FlatList
        data={recipes ?? []}
        keyExtractor={item => item.id}
        renderItem={renderRecipe}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="Aucune recette dans cette catégorie"
            message="Revenez plus tard ou créez votre propre recette."
            iconName="restaurant-outline"
          />
        }
        contentContainerStyle={[
          styles.listContent,
          { padding: theme.spacing.md },
        ]}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  screenPadding: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  itemWrapper: {
    marginBottom: 14,
  },
});
