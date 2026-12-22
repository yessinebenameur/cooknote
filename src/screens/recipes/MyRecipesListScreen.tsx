import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppText } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'MyRecipesList'>;

export function MyRecipesListScreen({ navigation }: Props) {
  const { theme } = useTheme();

  return (
    <AppLayout
      title="Mes recettes"
      subtitle="Vos favoris et vos créations personnelles."
      edges={['bottom', 'left', 'right']}>
      <View style={[styles.actions, { gap: theme.spacing.md }]}>
        <AppText variant="body" color={theme.colors.textSecondary}>
          Écran temporaire prêt pour la navigation.
        </AppText>
        <AppButton
          title="Créer une recette"
          onPress={() => navigation.navigate('RecipeForm', {})}
        />
        <AppButton
          title="Voir un détail"
          variant="secondary"
          onPress={() =>
            navigation.navigate('RecipeDetail', { recipeId: 'recipe-02' })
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
