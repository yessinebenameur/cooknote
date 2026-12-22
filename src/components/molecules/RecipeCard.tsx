import React, { type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppBadge, AppText } from '@/components/atoms';
import { useTheme } from '@/theme';
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Recipe,
} from '@/types';

export function isLocalImageUri(image: string): boolean {
  return (
    image.startsWith('file://') ||
    image.startsWith('content://') ||
    image.startsWith('data:image/')
  );
}

export function getCategoryIconName(category: Category): string {
  switch (category) {
    case 'entree':
      return 'leaf-outline';
    case 'plat':
      return 'restaurant-outline';
    case 'dessert':
      return 'ice-cream-outline';
    case 'petit-dejeuner':
      return 'cafe-outline';
    case 'snack':
      return 'fast-food-outline';
  }
}

export function getDifficultyBadgeVariant(
  difficulty: Difficulty,
): 'success' | 'warning' | 'primary' {
  switch (difficulty) {
    case 'facile':
      return 'success';
    case 'moyen':
      return 'warning';
    case 'difficile':
      return 'primary';
  }
}

export interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  footer?: ReactNode;
  compact?: boolean;
}

export function RecipeCard({
  recipe,
  onPress,
  footer,
  compact = false,
}: RecipeCardProps) {
  const { theme } = useTheme();
  const hasLocalImage = isLocalImageUri(recipe.image);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir la recette ${recipe.title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View
        style={[
          styles.mediaContainer,
          compact ? styles.mediaCompact : styles.mediaRegular,
          { backgroundColor: theme.colors.primarySoft },
        ]}>
        {hasLocalImage ? (
          <Image
            source={{ uri: recipe.image }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <Ionicons
            name={getCategoryIconName(recipe.category)}
            size={compact ? 32 : 40}
            color={theme.colors.primary}
          />
        )}
      </View>

      <View style={[styles.content, { padding: theme.spacing.md - 2 }]}>
        <AppText variant="subheading" numberOfLines={2}>
          {recipe.title}
        </AppText>

        <View style={styles.metaRow}>
          <AppBadge label={CATEGORY_LABELS[recipe.category]} variant="primary" />
          <AppBadge
            label={DIFFICULTY_LABELS[recipe.difficulty]}
            variant={getDifficultyBadgeVariant(recipe.difficulty)}
          />
          {recipe.isCustom ? <AppBadge label="Perso" /> : null}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons
              name="time-outline"
              size={15}
              color={theme.colors.textSecondary}
            />
            <AppText variant="caption">{recipe.durationMin} min</AppText>
          </View>
          <View style={styles.statItem}>
            <Ionicons
              name="people-outline"
              size={15}
              color={theme.colors.textSecondary}
            />
            <AppText variant="caption">{recipe.servings} pers.</AppText>
          </View>
        </View>

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  mediaContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaRegular: {
    height: 120,
  },
  mediaCompact: {
    height: 92,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footer: {
    marginTop: 4,
  },
});
