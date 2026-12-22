import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppBadge, AppButton, AppText } from '@/components/atoms';
import {
  EmptyState,
  getCategoryIconName,
  getDifficultyBadgeVariant,
  isLocalImageUri,
  LoadingState,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import {
  useCurrentUser,
  useFavoritesStore,
  useRecipesStore,
  useShoppingStore,
  useUserCustomRecipes,
  useUserFavorites,
} from '@/store';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';
import { MAX_SERVINGS, MIN_SERVINGS } from '@/utils/validators';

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

  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const { catalog, status, loadCatalog } = useRecipesStore(
    useShallow(state => ({
      catalog: state.catalog,
      status: state.status,
      loadCatalog: state.loadCatalog,
    })),
  );
  const customRecipes = useUserCustomRecipes(userId);
  const favorites = useUserFavorites(userId);
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const addRecipeIngredients = useShoppingStore(
    state => state.addRecipeIngredients,
  );

  const recipe = useMemo(() => {
    return (
      catalog.find(item => item.id === recipeId) ??
      customRecipes.find(item => item.id === recipeId) ??
      null
    );
  }, [catalog, customRecipes, recipeId]);

  const [selectedServings, setSelectedServings] = useState<number>(
    recipe?.servings ?? 2,
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!recipe && catalog.length === 0 && status === 'idle') {
      loadCatalog().catch(() => undefined);
    }
  }, [catalog.length, loadCatalog, recipe, status]);

  useEffect(() => {
    if (recipe) {
      setSelectedServings(
        Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, recipe.servings)),
      );
    }
  }, [recipe]);

  useEffect(() => {
    if (!addedFeedback) {
      return;
    }
    const timer = setTimeout(() => setAddedFeedback(false), 2500);
    return () => clearTimeout(timer);
  }, [addedFeedback]);

  if (!recipe && status === 'loading') {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <LoadingState message="Chargement de la recette..." />
      </AppLayout>
    );
  }

  if (!recipe) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <EmptyState
          title="Recette introuvable"
          message="Cette recette n'est plus disponible."
          iconName="alert-circle-outline"
        />
      </AppLayout>
    );
  }

  const isFavorite = favorites.includes(recipe.id);
  const hasLocalImage = isLocalImageUri(recipe.image);

  const handleDecrementServings = (): void => {
    setSelectedServings(prev => Math.max(MIN_SERVINGS, prev - 1));
  };

  const handleIncrementServings = (): void => {
    setSelectedServings(prev => Math.min(MAX_SERVINGS, prev + 1));
  };

  const handleToggleFavorite = (): void => {
    if (!userId) {
      return;
    }
    toggleFavorite(userId, recipe.id);
  };

  const handleAddToShoppingList = (): void => {
    if (!userId) {
      return;
    }
    addRecipeIngredients(userId, recipe, selectedServings);
    setAddedFeedback(true);
  };

  return (
    <AppLayout
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.layoutContent}>
      <View
        style={[
          styles.hero,
          { backgroundColor: theme.colors.primarySoft },
        ]}>
        {hasLocalImage ? (
          <Image
            source={{ uri: recipe.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : (
          <Ionicons
            name={getCategoryIconName(recipe.category)}
            size={64}
            color={theme.colors.primary}
          />
        )}
      </View>

      <View
        style={[
          styles.body,
          { padding: theme.spacing.lg, gap: theme.spacing.lg },
        ]}>
        <View style={{ gap: theme.spacing.sm }}>
          <View style={styles.titleRow}>
            <AppText variant="title" style={styles.flexTitle}>
              {recipe.title}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
              }
              hitSlop={8}
              onPress={handleToggleFavorite}
              style={[
                styles.favoriteButton,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radius.full,
                },
              ]}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={
                  isFavorite ? theme.colors.error : theme.colors.textSecondary
                }
              />
            </Pressable>
          </View>

          <View style={styles.badgeRow}>
            <AppBadge label={CATEGORY_LABELS[recipe.category]} variant="primary" />
            <AppBadge
              label={DIFFICULTY_LABELS[recipe.difficulty]}
              variant={getDifficultyBadgeVariant(recipe.difficulty)}
            />
            <AppBadge label={`${recipe.durationMin} min`} />
            {recipe.isCustom ? <AppBadge label="Perso" /> : null}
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
          <View style={styles.servingsRow}>
            <View style={styles.servingsLabelBlock}>
              <AppText variant="subheading">Nombre de personnes</AppText>
              <AppText variant="caption">
                Les quantités sont recalculées automatiquement.
              </AppText>
            </View>

            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Diminuer le nombre de personnes"
                disabled={selectedServings <= MIN_SERVINGS}
                onPress={handleDecrementServings}
                style={[
                  styles.stepperButton,
                  selectedServings <= MIN_SERVINGS
                    ? styles.stepperDisabled
                    : null,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radius.full,
                  },
                ]}>
                <Ionicons
                  name="remove"
                  size={20}
                  color={theme.colors.textPrimary}
                />
              </Pressable>

              <AppText variant="subheading" style={styles.servingsValue}>
                {selectedServings}
              </AppText>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Augmenter le nombre de personnes"
                disabled={selectedServings >= MAX_SERVINGS}
                onPress={handleIncrementServings}
                style={[
                  styles.stepperButton,
                  selectedServings >= MAX_SERVINGS
                    ? styles.stepperDisabled
                    : null,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radius.full,
                  },
                ]}>
                <Ionicons
                  name="add"
                  size={20}
                  color={theme.colors.textPrimary}
                />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="heading">Ingrédients</AppText>
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.card,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.md,
                gap: theme.spacing.sm + 2,
              },
            ]}>
            {recipe.ingredients.map((ingredient, index) => {
              const scaled = scaleQuantity(
                ingredient.quantity,
                recipe.servings,
                selectedServings,
              );
              return (
                <View
                  key={`${ingredient.name}-${index}`}
                  style={styles.ingredientRow}>
                  <AppText variant="body" style={styles.ingredientName}>
                    {ingredient.name}
                  </AppText>
                  <AppText
                    variant="body"
                    weight="600"
                    color={theme.colors.primary}>
                    {formatQuantity(scaled)} {ingredient.unit}
                  </AppText>
                </View>
              );
            })}
          </View>

          <AppButton
            title={
              addedFeedback
                ? 'Ajouté à la liste de courses !'
                : 'Ajouter à ma liste de courses'
            }
            variant={addedFeedback ? 'secondary' : 'primary'}
            onPress={handleAddToShoppingList}
            style={styles.addShoppingButton}
          />
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="heading">Préparation</AppText>
          {recipe.steps.map((step, index) => (
            <View
              key={`step-${index}`}
              style={[
                styles.stepCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.md,
                  padding: theme.spacing.md,
                },
              ]}>
              <View
                style={[
                  styles.stepNumber,
                  { backgroundColor: theme.colors.primarySoft },
                ]}>
                <AppText
                  variant="caption"
                  weight="700"
                  color={theme.colors.primary}>
                  {index + 1}
                </AppText>
              </View>
              <AppText variant="body" style={styles.stepText}>
                {step}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layoutContent: {
    paddingHorizontal: 0,
    paddingVertical: 0,
    paddingBottom: 24,
  },
  hero: {
    width: '100%',
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  body: {
    width: '100%',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  flexTitle: {
    flex: 1,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    borderWidth: 1,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  servingsLabelBlock: {
    flex: 1,
    gap: 2,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    opacity: 0.4,
  },
  servingsValue: {
    minWidth: 24,
    textAlign: 'center',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ingredientName: {
    flex: 1,
  },
  addShoppingButton: {
    marginTop: 4,
  },
  stepCard: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepText: {
    flex: 1,
  },
});
