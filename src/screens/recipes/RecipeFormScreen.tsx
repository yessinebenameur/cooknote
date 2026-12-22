import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>;

export function RecipeFormScreen({ route }: Props) {
  const { theme } = useTheme();
  const recipeId = route.params?.recipeId;

  return (
    <AppLayout
      title={recipeId ? 'Modifier la recette' : 'Nouvelle recette'}
      subtitle="Formulaire temporaire de recette personnelle."
      edges={['bottom', 'left', 'right']}>
      <View style={styles.content}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          {recipeId ? `Édition de : ${recipeId}` : 'Mode création'}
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
