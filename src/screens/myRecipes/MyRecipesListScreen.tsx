import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppText } from '@/components/atoms';
import { EmptyState, RecipeCard } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import {
  useCurrentUser,
  useRecipesStore,
  useUserCustomRecipes,
  useUserFavorites,
} from '@/store';
import { useTheme } from '@/theme';
import type { Recipe } from '@/types';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesList'>;
type Segment = 'favorites' | 'custom';

export function MyRecipesListScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const [segment, setSegment] = useState<Segment>('favorites');

  const { catalog, status, loadCatalog, deleteCustomRecipe } = useRecipesStore(
    useShallow(state => ({
      catalog: state.catalog,
      status: state.status,
      loadCatalog: state.loadCatalog,
      deleteCustomRecipe: state.deleteCustomRecipe,
    })),
  );
  const customRecipes = useUserCustomRecipes(userId);
  const favoriteIds = useUserFavorites(userId);

  useEffect(() => {
    if (catalog.length === 0 && status === 'idle') {
      loadCatalog().catch(() => undefined);
    }
  }, [catalog.length, loadCatalog, status]);

  const favoriteRecipes = useMemo<Recipe[]>(() => {
    const allRecipes = [...catalog, ...customRecipes];
    const idSet = new Set(favoriteIds);
    return allRecipes.filter(recipe => idSet.has(recipe.id));
  }, [catalog, customRecipes, favoriteIds]);

  const handleConfirmDelete = (recipe: Recipe): void => {
    if (!userId) {
      return;
    }

    Alert.alert(
      'Supprimer la recette',
      `Voulez-vous vraiment supprimer « ${recipe.title} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteCustomRecipe(userId, recipe.id),
        },
      ],
    );
  };

  const renderRecipe = ({ item }: ListRenderItemInfo<Recipe>) => (
    <View style={styles.itemWrapper}>
      <RecipeCard
        recipe={item}
        onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
        footer={
          segment === 'custom' ? (
            <View style={styles.cardActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Modifier ${item.title}`}
                onPress={() =>
                  navigation.navigate('RecipeForm', { recipeId: item.id })
                }
                style={[
                  styles.actionChip,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radius.sm,
                  },
                ]}>
                <Ionicons
                  name="create-outline"
                  size={16}
                  color={theme.colors.primary}
                />
                <AppText
                  variant="caption"
                  weight="600"
                  color={theme.colors.primary}>
                  Modifier
                </AppText>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Supprimer ${item.title}`}
                onPress={() => handleConfirmDelete(item)}
                style={[
                  styles.actionChip,
                  {
                    backgroundColor: theme.colors.errorSoft,
                    borderRadius: theme.radius.sm,
                  },
                ]}>
                <Ionicons
                  name="trash-outline"
                  size={16}
                  color={theme.colors.error}
                />
                <AppText
                  variant="caption"
                  weight="600"
                  color={theme.colors.error}>
                  Supprimer
                </AppText>
              </Pressable>
            </View>
          ) : undefined
        }
      />
    </View>
  );

  const displayedRecipes =
    segment === 'favorites' ? favoriteRecipes : customRecipes;

  return (
    <AppLayout
      scrollable={false}
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.screenPadding}>
      <View
        style={[
          styles.segmentContainer,
          {
            marginHorizontal: theme.spacing.md,
            marginTop: theme.spacing.md,
            marginBottom: theme.spacing.sm,
            backgroundColor: theme.colors.surfaceElevated,
            borderRadius: theme.radius.md,
          },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: segment === 'favorites' }}
          onPress={() => setSegment('favorites')}
          style={[
            styles.segmentButton,
            segment === 'favorites'
              ? { backgroundColor: theme.colors.surface }
              : styles.segmentInactive,
            { borderRadius: theme.radius.sm },
          ]}>
          <AppText
            variant="caption"
            weight="700"
            color={
              segment === 'favorites'
                ? theme.colors.primary
                : theme.colors.textSecondary
            }>
            Favoris ({favoriteRecipes.length})
          </AppText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: segment === 'custom' }}
          onPress={() => setSegment('custom')}
          style={[
            styles.segmentButton,
            segment === 'custom'
              ? { backgroundColor: theme.colors.surface }
              : styles.segmentInactive,
            { borderRadius: theme.radius.sm },
          ]}>
          <AppText
            variant="caption"
            weight="700"
            color={
              segment === 'custom'
                ? theme.colors.primary
                : theme.colors.textSecondary
            }>
            Créées par moi ({customRecipes.length})
          </AppText>
        </Pressable>
      </View>

      <FlatList
        data={displayedRecipes}
        keyExtractor={item => item.id}
        renderItem={renderRecipe}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          segment === 'favorites' ? (
            <EmptyState
              title="Aucun favori pour l'instant"
              message="Ajoutez des recettes à vos favoris depuis l'onglet Découvrir."
              iconName="heart-outline"
            />
          ) : (
            <EmptyState
              title="Aucune recette personnelle"
              message="Créez votre première recette maison avec le bouton +."
              iconName="book-outline"
              actionLabel="Créer une recette"
              onAction={() => navigation.navigate('RecipeForm', {})}
            />
          )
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
  segmentContainer: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  segmentInactive: {
    backgroundColor: 'transparent',
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  itemWrapper: {
    marginBottom: 14,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
