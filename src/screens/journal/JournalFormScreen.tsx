import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppInput, AppText } from '@/components/atoms';
import { isLocalImageUri, RatingStars } from '@/components/molecules';
import { PhotoPickerModal } from '@/components/organisms';
import { AppLayout } from '@/components/templates';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import {
  useCurrentUser,
  useJournalStore,
  useRecipesStore,
  useUserCustomRecipes,
} from '@/store';
import { useTheme } from '@/theme';
import type { Rating, Recipe } from '@/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<JournalStackParamList, 'JournalForm'>,
  NativeStackScreenProps<RootStackParamList>
>;

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function JournalFormScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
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
  const addEntry = useJournalStore(state => state.addEntry);

  const allRecipes = useMemo<Recipe[]>(
    () => [...customRecipes, ...catalog],
    [catalog, customRecipes],
  );

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    route.params?.scannedRecipeId ?? '',
  );
  const [photoUri, setPhotoUri] = useState('');
  const [date, setDate] = useState(getTodayIsoDate());
  const [rating, setRating] = useState<Rating>(4);
  const [comment, setComment] = useState('');
  const [recipeModalVisible, setRecipeModalVisible] = useState(false);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [recipeError, setRecipeError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (catalog.length === 0 && status === 'idle') {
      loadCatalog().catch(() => undefined);
    }
  }, [catalog.length, loadCatalog, status]);

  useEffect(() => {
    if (route.params?.scannedRecipeId) {
      setSelectedRecipeId(route.params.scannedRecipeId);
      setRecipeError(null);
    }
  }, [route.params?.scannedRecipeId]);

  const selectedRecipe = useMemo(
    () => allRecipes.find(recipe => recipe.id === selectedRecipeId) ?? null,
    [allRecipes, selectedRecipeId],
  );

  const handleSave = (): void => {
    if (!userId) {
      return;
    }

    let valid = true;
    if (!selectedRecipe) {
      setRecipeError('Veuillez sélectionner ou scanner une recette.');
      valid = false;
    } else {
      setRecipeError(null);
    }

    const trimmedDate = date.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      setDateError('Utilisez le format AAAA-MM-JJ.');
      valid = false;
    } else {
      setDateError(null);
    }

    if (!valid || !selectedRecipe) {
      return;
    }

    addEntry(userId, {
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      photoUri,
      date: trimmedDate,
      rating,
      comment: comment.trim(),
    });
    navigation.goBack();
  };

  const renderRecipeOption = ({ item }: ListRenderItemInfo<Recipe>) => {
    const isSelected = item.id === selectedRecipeId;
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setSelectedRecipeId(item.id);
          setRecipeError(null);
          setRecipeModalVisible(false);
        }}
        style={[
          styles.recipeOption,
          { borderBottomColor: theme.colors.border },
          isSelected
            ? { backgroundColor: theme.colors.primarySoft }
            : styles.optionUnselected,
        ]}>
        <AppText
          variant="body"
          weight={isSelected ? '700' : '400'}
          color={isSelected ? theme.colors.primary : theme.colors.textPrimary}>
          {item.title}
        </AppText>
        {isSelected ? (
          <Ionicons name="checkmark" size={20} color={theme.colors.primary} />
        ) : null}
      </Pressable>
    );
  };

  const hasPhoto = isLocalImageUri(photoUri);

  return (
    <AppLayout edges={['bottom', 'left', 'right']}>
      <View style={[styles.form, { gap: theme.spacing.lg }]}>
        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Recette réalisée
          </AppText>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choisir une recette"
            onPress={() => setRecipeModalVisible(true)}
            style={[
              styles.selectorButton,
              {
                backgroundColor: theme.colors.inputBackground,
                borderColor: recipeError
                  ? theme.colors.error
                  : theme.colors.border,
                borderRadius: theme.radius.md,
              },
            ]}>
            <AppText
              variant="body"
              color={
                selectedRecipe
                  ? theme.colors.textPrimary
                  : theme.colors.textSecondary
              }>
              {selectedRecipe
                ? selectedRecipe.title
                : 'Sélectionner une recette...'}
            </AppText>
            <Ionicons
              name="chevron-down"
              size={20}
              color={theme.colors.textSecondary}
            />
          </Pressable>

          {recipeError ? <AppText variant="error">{recipeError}</AppText> : null}

          <AppButton
            title="Scanner un QR code"
            variant="secondary"
            onPress={() =>
              navigation.navigate('QRScannerModal', {
                onScanRoute: 'JournalForm',
              })
            }
          />
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Photo du plat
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
            {hasPhoto ? (
              <Image
                source={{ uri: photoUri }}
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
            title={hasPhoto ? 'Changer la photo' : 'Ajouter une photo'}
            variant="secondary"
            onPress={() => setPhotoModalVisible(true)}
          />
        </View>

        <AppInput
          label="Date (AAAA-MM-JJ)"
          value={date}
          onChangeText={setDate}
          error={dateError}
          placeholder="2026-12-22"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="caption" weight="600">
            Note ({rating} / 5)
          </AppText>
          <RatingStars value={rating} onChange={setRating} size={30} />
        </View>

        <AppInput
          label="Commentaire"
          value={comment}
          onChangeText={setComment}
          placeholder="Qu'avez-vous pensé de ce plat ?"
          multiline
          style={styles.commentInput}
        />

        <AppButton title="Enregistrer dans le carnet" onPress={handleSave} />
      </View>

      <Modal
        visible={recipeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRecipeModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.lg,
                padding: theme.spacing.md,
              },
            ]}>
            <View style={styles.modalHeader}>
              <AppText variant="subheading">Choisir une recette</AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer la liste"
                hitSlop={8}
                onPress={() => setRecipeModalVisible(false)}>
                <Ionicons
                  name="close"
                  size={24}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <FlatList
              data={allRecipes}
              keyExtractor={item => item.id}
              renderItem={renderRecipeOption}
              style={styles.modalList}
            />
          </View>
        </View>
      </Modal>

      <PhotoPickerModal
        visible={photoModalVisible}
        onClose={() => setPhotoModalVisible(false)}
        onPhotoSelected={setPhotoUri}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    paddingBottom: 24,
  },
  selectorButton: {
    minHeight: 48,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  photoPreview: {
    height: 170,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  commentInput: {
    minHeight: 92,
    textAlignVertical: 'top',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalSheet: {
    maxHeight: '70%',
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalList: {
    flexGrow: 0,
  },
  recipeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionUnselected: {
    backgroundColor: 'transparent',
  },
});
