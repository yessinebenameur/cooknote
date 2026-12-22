import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppInput, AppText } from '@/components/atoms';
import { FilterChip, isLocalImageUri } from '@/components/molecules';
import { PhotoPickerModal } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type { MyRecipesStackParamList } from '@/navigation/types';
import {
  useCurrentUser,
  useRecipesStore,
  useUserCustomRecipes,
} from '@/store';
import { useTheme } from '@/theme';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Ingredient,
  type RecipeFormData,
} from '@/types';
import {
  hasRecipeFormErrors,
  validateRecipeForm,
  type RecipeFormErrors,
} from '@/utils/validators';

type Props = NativeStackScreenProps<MyRecipesStackParamList, 'RecipeForm'>;

interface IngredientRow {
  id: string;
  name: string;
  quantity: string;
  unit: string;
}

interface StepRow {
  id: string;
  text: string;
}

let rowCounter = 0;

function createRowId(prefix: string): string {
  rowCounter += 1;
  return `${prefix}-${Date.now()}-${rowCounter}`;
}

function parseQuantity(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  if (normalized.length === 0) {
    return NaN;
  }
  return Number(normalized);
}

export function RecipeFormScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const recipeId = route.params?.recipeId;
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const customRecipes = useUserCustomRecipes(userId);
  const { addCustomRecipe, updateCustomRecipe } = useRecipesStore(
    useShallow(state => ({
      addCustomRecipe: state.addCustomRecipe,
      updateCustomRecipe: state.updateCustomRecipe,
    })),
  );

  const existingRecipe = useMemo(
    () =>
      recipeId
        ? customRecipes.find(recipe => recipe.id === recipeId) ?? null
        : null,
    [customRecipes, recipeId],
  );

  const [title, setTitle] = useState(existingRecipe?.title ?? '');
  const [category, setCategory] = useState<Category>(
    existingRecipe?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existingRecipe?.difficulty ?? 'facile',
  );
  const [durationText, setDurationText] = useState(
    existingRecipe ? String(existingRecipe.durationMin) : '20',
  );
  const [servingsText, setServingsText] = useState(
    existingRecipe ? String(existingRecipe.servings) : '2',
  );
  const [image, setImage] = useState(existingRecipe?.image ?? '');

  const [ingredientRows, setIngredientRows] = useState<IngredientRow[]>(() => {
    if (existingRecipe && existingRecipe.ingredients.length > 0) {
      return existingRecipe.ingredients.map(ingredient => ({
        id: createRowId('ing'),
        name: ingredient.name,
        quantity: String(ingredient.quantity),
        unit: ingredient.unit,
      }));
    }
    return [{ id: createRowId('ing'), name: '', quantity: '', unit: 'g' }];
  });

  const [stepRows, setStepRows] = useState<StepRow[]>(() => {
    if (existingRecipe && existingRecipe.steps.length > 0) {
      return existingRecipe.steps.map(text => ({
        id: createRowId('step'),
        text,
      }));
    }
    return [{ id: createRowId('step'), text: '' }];
  });

  const [errors, setErrors] = useState<RecipeFormErrors>({});
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  const handleAddIngredient = (): void => {
    setIngredientRows(prev => [
      ...prev,
      { id: createRowId('ing'), name: '', quantity: '', unit: 'g' },
    ]);
  };

  const handleRemoveIngredient = (id: string): void => {
    setIngredientRows(prev =>
      prev.length > 1 ? prev.filter(row => row.id !== id) : prev,
    );
  };

  const handleUpdateIngredient = (
    id: string,
    field: 'name' | 'quantity' | 'unit',
    value: string,
  ): void => {
    setIngredientRows(prev =>
      prev.map(row => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddStep = (): void => {
    setStepRows(prev => [...prev, { id: createRowId('step'), text: '' }]);
  };

  const handleRemoveStep = (id: string): void => {
    setStepRows(prev =>
      prev.length > 1 ? prev.filter(row => row.id !== id) : prev,
    );
  };

  const handleUpdateStep = (id: string, text: string): void => {
    setStepRows(prev =>
      prev.map(row => (row.id === id ? { ...row, text } : row)),
    );
  };

  const handleOpenPhotoPicker = (): void => {
    setPhotoModalVisible(true);
  };

  const handleSubmit = (): void => {
    if (!userId) {
      return;
    }

    const parsedIngredients: Ingredient[] = ingredientRows.map(row => ({
      name: row.name.trim(),
      quantity: parseQuantity(row.quantity),
      unit: row.unit.trim(),
    }));

    const formData: RecipeFormData = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: Number(durationText.trim().replace(',', '.')),
      servings: Number(servingsText.trim()),
      image,
      ingredients: parsedIngredients,
      steps: stepRows.map(row => row.text.trim()),
    };

    const validationErrors = validateRecipeForm(formData);
    setErrors(validationErrors);
    if (hasRecipeFormErrors(validationErrors)) {
      return;
    }

    if (recipeId && existingRecipe) {
      updateCustomRecipe(userId, recipeId, formData);
    } else {
      addCustomRecipe(userId, formData);
    }
    navigation.goBack();
  };

  const hasLocalImage = isLocalImageUri(image);

  return (
    <AppLayout edges={['bottom', 'left', 'right']}>
      <View style={[styles.form, { gap: theme.spacing.lg }]}>
        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Photo
          </AppText>
          <View
            style={[
              styles.photoPreview,
              {
                backgroundColor: theme.colors.primarySoft,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
              },
            ]}>
            {hasLocalImage ? (
              <Image
                source={{ uri: image }}
                style={styles.previewImage}
                resizeMode="cover"
              />
            ) : (
              <Ionicons
                name="camera-outline"
                size={36}
                color={theme.colors.primary}
              />
            )}
          </View>
          <AppButton
            title={hasLocalImage ? 'Changer la photo' : 'Ajouter une photo'}
            variant="secondary"
            onPress={handleOpenPhotoPicker}
          />
          {image.length > 0 ? (
            <AppButton
              title="Retirer la photo"
              variant="ghost"
              onPress={() => setImage('')}
            />
          ) : null}
        </View>

        <AppInput
          label="Titre"
          value={title}
          onChangeText={setTitle}
          error={errors.title}
          placeholder="Ex. Pâtes au pesto maison"
        />

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Catégorie
          </AppText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}>
            {CATEGORIES.map(item => (
              <FilterChip
                key={item}
                label={CATEGORY_LABELS[item]}
                selected={category === item}
                onPress={() => setCategory(item)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Difficulté
          </AppText>
          <View style={styles.chipRow}>
            {DIFFICULTIES.map(item => (
              <FilterChip
                key={item}
                label={DIFFICULTY_LABELS[item]}
                selected={difficulty === item}
                onPress={() => setDifficulty(item)}
              />
            ))}
          </View>
        </View>

        <View style={styles.twoColumns}>
          <View style={styles.flexItem}>
            <AppInput
              label="Durée (min)"
              value={durationText}
              onChangeText={setDurationText}
              error={errors.durationMin}
              keyboardType="numeric"
              placeholder="20"
            />
          </View>
          <View style={styles.flexItem}>
            <AppInput
              label="Personnes (1–8)"
              value={servingsText}
              onChangeText={setServingsText}
              error={errors.servings}
              keyboardType="number-pad"
              placeholder="2"
            />
          </View>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <View style={styles.sectionHeader}>
            <AppText variant="subheading">Ingrédients</AppText>
            <AppButton
              title="+ Ajouter"
              variant="ghost"
              fullWidth={false}
              onPress={handleAddIngredient}
              style={styles.inlineButton}
            />
          </View>

          {ingredientRows.map((row, index) => (
            <View
              key={row.id}
              style={[
                styles.dynamicCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.md,
                  padding: theme.spacing.sm + 4,
                },
              ]}>
              <View style={styles.dynamicHeader}>
                <AppText variant="caption" weight="600">
                  Ingrédient {index + 1}
                </AppText>
                {ingredientRows.length > 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer l'ingrédient ${index + 1}`}
                    hitSlop={8}
                    onPress={() => handleRemoveIngredient(row.id)}>
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={theme.colors.error}
                    />
                  </Pressable>
                ) : null}
              </View>

              <TextInput
                value={row.name}
                onChangeText={val => handleUpdateIngredient(row.id, 'name', val)}
                placeholder="Nom (ex. Spaghetti)"
                placeholderTextColor={theme.colors.textSecondary}
                style={[
                  styles.inlineInput,
                  {
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              />

              <View style={styles.twoColumns}>
                <TextInput
                  value={row.quantity}
                  onChangeText={val =>
                    handleUpdateIngredient(row.id, 'quantity', val)
                  }
                  placeholder="Qté"
                  keyboardType="decimal-pad"
                  placeholderTextColor={theme.colors.textSecondary}
                  style={[
                    styles.inlineInput,
                    styles.flexItem,
                    {
                      color: theme.colors.textPrimary,
                      backgroundColor: theme.colors.inputBackground,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                />
                <TextInput
                  value={row.unit}
                  onChangeText={val =>
                    handleUpdateIngredient(row.id, 'unit', val)
                  }
                  placeholder="Unité (g, ml...)"
                  placeholderTextColor={theme.colors.textSecondary}
                  style={[
                    styles.inlineInput,
                    styles.flexItem,
                    {
                      color: theme.colors.textPrimary,
                      backgroundColor: theme.colors.inputBackground,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                />
              </View>
            </View>
          ))}

          {errors.ingredients ? (
            <AppText variant="error">{errors.ingredients}</AppText>
          ) : null}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <View style={styles.sectionHeader}>
            <AppText variant="subheading">Étapes</AppText>
            <AppButton
              title="+ Ajouter"
              variant="ghost"
              fullWidth={false}
              onPress={handleAddStep}
              style={styles.inlineButton}
            />
          </View>

          {stepRows.map((row, index) => (
            <View
              key={row.id}
              style={[
                styles.dynamicCard,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.md,
                  padding: theme.spacing.sm + 4,
                },
              ]}>
              <View style={styles.dynamicHeader}>
                <AppText variant="caption" weight="600">
                  Étape {index + 1}
                </AppText>
                {stepRows.length > 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Supprimer l'étape ${index + 1}`}
                    hitSlop={8}
                    onPress={() => handleRemoveStep(row.id)}>
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={theme.colors.error}
                    />
                  </Pressable>
                ) : null}
              </View>

              <TextInput
                value={row.text}
                onChangeText={val => handleUpdateStep(row.id, val)}
                placeholder="Décrivez cette étape..."
                placeholderTextColor={theme.colors.textSecondary}
                multiline
                style={[
                  styles.inlineInput,
                  styles.multilineInput,
                  {
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.sm,
                  },
                ]}
              />
            </View>
          ))}

          {errors.steps ? (
            <AppText variant="error">{errors.steps}</AppText>
          ) : null}
        </View>

        <AppButton
          title={
            existingRecipe
              ? 'Enregistrer les modifications'
              : 'Enregistrer la recette'
          }
          onPress={handleSubmit}
        />
      </View>

      <PhotoPickerModal
        visible={photoModalVisible}
        onClose={() => setPhotoModalVisible(false)}
        onPhotoSelected={setImage}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    paddingBottom: 24,
  },
  photoPreview: {
    height: 150,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  flexItem: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inlineButton: {
    minHeight: 36,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  dynamicCard: {
    borderWidth: 1,
    gap: 8,
  },
  dynamicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inlineInput: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
});
