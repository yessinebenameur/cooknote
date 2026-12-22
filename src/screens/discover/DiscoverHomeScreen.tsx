import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppText } from '@/components/atoms';
import {
  EmptyState,
  ErrorState,
  FilterChip,
  getCategoryIconName,
  LoadingState,
  RecipeCard,
  SearchBar,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useDebounce } from '@/hooks';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Recipe,
} from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

const DURATION_OPTIONS: readonly { label: string; value: number | null }[] = [
  { label: 'Toutes', value: null },
  { label: '≤ 15 min', value: 15 },
  { label: '≤ 30 min', value: 30 },
  { label: '≤ 60 min', value: 60 },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

interface CategoryTileProps {
  category: Category;
  count: number;
  onPress: () => void;
}

function CategoryTile({ category, count, onPress }: CategoryTileProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Catégorie ${CATEGORY_LABELS[category]}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryTile,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.md,
          opacity: pressed ? 0.9 : 1,
        },
      ]}>
      <View
        style={[
          styles.categoryIconCircle,
          { backgroundColor: theme.colors.primarySoft },
        ]}>
        <Ionicons
          name={getCategoryIconName(category)}
          size={24}
          color={theme.colors.primary}
        />
      </View>
      <AppText variant="subheading" numberOfLines={1}>
        {CATEGORY_LABELS[category]}
      </AppText>
      <AppText variant="caption">
        {count} {count > 1 ? 'recettes' : 'recette'}
      </AppText>
    </Pressable>
  );
}

export function DiscoverHomeScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const {
    catalog,
    randomRecipe,
    status,
    randomStatus,
    error,
    loadCatalog,
    loadRandomRecipe,
  } = useRecipesStore(
    useShallow(state => ({
      catalog: state.catalog,
      randomRecipe: state.randomRecipe,
      status: state.status,
      randomStatus: state.randomStatus,
      error: state.error,
      loadCatalog: state.loadCatalog,
      loadRandomRecipe: state.loadRandomRecipe,
    })),
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty | null>(null);
  const [maxDurationMin, setMaxDurationMin] = useState<number | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 400);

  useEffect(() => {
    if (catalog.length === 0 && status === 'idle') {
      loadCatalog().catch(() => undefined);
    }
    if (!randomRecipe && randomStatus === 'idle') {
      loadRandomRecipe().catch(() => undefined);
    }
  }, [
    catalog.length,
    loadCatalog,
    loadRandomRecipe,
    randomRecipe,
    randomStatus,
    status,
  ]);

  const isFiltering =
    debouncedQuery.trim().length > 0 ||
    selectedDifficulty !== null ||
    maxDurationMin !== null;

  const filteredRecipes = useMemo<Recipe[]>(() => {
    const query = normalizeText(debouncedQuery);
    return catalog.filter(recipe => {
      if (selectedDifficulty && recipe.difficulty !== selectedDifficulty) {
        return false;
      }
      if (maxDurationMin !== null && recipe.durationMin > maxDurationMin) {
        return false;
      }
      if (query.length > 0) {
        const matchesTitle = normalizeText(recipe.title).includes(query);
        const matchesIngredient = recipe.ingredients.some(ingredient =>
          normalizeText(ingredient.name).includes(query),
        );
        return matchesTitle || matchesIngredient;
      }
      return true;
    });
  }, [catalog, debouncedQuery, maxDurationMin, selectedDifficulty]);

  const categoryCounts = useMemo<Record<Category, number>>(() => {
    const counts: Record<Category, number> = {
      entree: 0,
      plat: 0,
      dessert: 0,
      'petit-dejeuner': 0,
      snack: 0,
    };
    for (const recipe of catalog) {
      counts[recipe.category] += 1;
    }
    return counts;
  }, [catalog]);

  const handleResetFilters = (): void => {
    setSearchQuery('');
    setSelectedDifficulty(null);
    setMaxDurationMin(null);
  };

  const renderCategoryItem = ({ item }: ListRenderItemInfo<Category>) => (
    <View style={styles.gridItemWrapper}>
      <CategoryTile
        category={item}
        count={categoryCounts[item]}
        onPress={() => navigation.navigate('CategoryRecipes', { category: item })}
      />
    </View>
  );

  const renderRecipeItem = ({ item }: ListRenderItemInfo<Recipe>) => (
    <View style={styles.recipeItemWrapper}>
      <RecipeCard
        recipe={item}
        compact
        onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
      />
    </View>
  );

  const listHeader = (
    <View style={[styles.headerContent, { gap: theme.spacing.md }]}>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={styles.sectionHeader}>
          <AppText variant="subheading">Recette du jour</AppText>
          <AppButton
            title="Autre recette"
            variant="ghost"
            fullWidth={false}
            loading={randomStatus === 'loading'}
            onPress={() => {
              loadRandomRecipe().catch(() => undefined);
            }}
            style={styles.shuffleButton}
          />
        </View>
        {randomRecipe ? (
          <RecipeCard
            recipe={randomRecipe}
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: randomRecipe.id })
            }
          />
        ) : randomStatus === 'loading' ? (
          <LoadingState message="Tirage d'une recette du jour..." />
        ) : null}
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {DIFFICULTIES.map(difficulty => (
            <FilterChip
              key={difficulty}
              label={DIFFICULTY_LABELS[difficulty]}
              selected={selectedDifficulty === difficulty}
              onPress={() =>
                setSelectedDifficulty(prev =>
                  prev === difficulty ? null : difficulty,
                )
              }
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}>
          {DURATION_OPTIONS.map(option => (
            <FilterChip
              key={option.label}
              label={option.label}
              selected={maxDurationMin === option.value}
              onPress={() => setMaxDurationMin(option.value)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.sectionHeader}>
        <AppText variant="subheading">
          {isFiltering
            ? `Résultats (${filteredRecipes.length})`
            : 'Catégories'}
        </AppText>
        {isFiltering ? (
          <AppButton
            title="Réinitialiser"
            variant="ghost"
            fullWidth={false}
            onPress={handleResetFilters}
            style={styles.shuffleButton}
          />
        ) : null}
      </View>
    </View>
  );

  if (status === 'loading' && catalog.length === 0) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <LoadingState />
      </AppLayout>
    );
  }

  if (status === 'error' && catalog.length === 0) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <ErrorState
          message={error ?? 'Impossible de charger le catalogue.'}
          onRetry={() => {
            loadCatalog().catch(() => undefined);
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
      {isFiltering ? (
        <FlatList
          key="filtered-recipes-list"
          data={filteredRecipes}
          keyExtractor={item => item.id}
          renderItem={renderRecipeItem}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <EmptyState
              title="Aucune recette trouvée"
              message="Essayez un autre mot-clé ou modifiez vos filtres."
              iconName="search-outline"
              actionLabel="Réinitialiser les filtres"
              onAction={handleResetFilters}
            />
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.listContent,
            { padding: theme.spacing.md },
          ]}
        />
      ) : (
        <FlatList
          key="categories-grid"
          data={CATEGORIES}
          numColumns={2}
          keyExtractor={item => item}
          renderItem={renderCategoryItem}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <EmptyState
              title="Catalogue vide"
              message="Aucune catégorie disponible pour le moment."
            />
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.listContent,
            { padding: theme.spacing.md },
          ]}
        />
      )}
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
  headerContent: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  shuffleButton: {
    minHeight: 36,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  columnWrapper: {
    gap: 12,
  },
  gridItemWrapper: {
    flex: 1,
    marginBottom: 12,
  },
  recipeItemWrapper: {
    marginBottom: 12,
  },
  categoryTile: {
    borderWidth: 1,
    gap: 8,
    alignItems: 'flex-start',
  },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
