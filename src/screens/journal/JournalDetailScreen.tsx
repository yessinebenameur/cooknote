import React from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppButton, AppText } from '@/components/atoms';
import {
  EmptyState,
  isLocalImageUri,
  RatingStars,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useCurrentUser, useJournalStore } from '@/store';
import { useTheme } from '@/theme';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route, navigation }: Props) {
  const { theme } = useTheme();
  const { entryId } = route.params;
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const entry = useJournalStore(state => {
    if (!userId) {
      return null;
    }
    const list = state.entriesByUser[userId] ?? [];
    return list.find(item => item.id === entryId) ?? null;
  });
  const deleteEntry = useJournalStore(state => state.deleteEntry);

  if (!entry) {
    return (
      <AppLayout scrollable={false} edges={['bottom', 'left', 'right']}>
        <EmptyState
          title="Entrée introuvable"
          message="Cette entrée du carnet a été supprimée."
          iconName="alert-circle-outline"
        />
      </AppLayout>
    );
  }

  const handleConfirmDelete = (): void => {
    if (!userId) {
      return;
    }

    Alert.alert(
      "Supprimer l'entrée",
      `Voulez-vous vraiment supprimer votre note pour « ${entry.recipeTitle} » ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteEntry(userId, entry.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const hasPhoto = isLocalImageUri(entry.photoUri);

  return (
    <AppLayout
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.layoutContent}>
      <View
        style={[
          styles.hero,
          { backgroundColor: theme.colors.primarySoft },
        ]}>
        {hasPhoto ? (
          <Image
            source={{ uri: entry.photoUri }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : (
          <Ionicons
            name="camera-outline"
            size={60}
            color={theme.colors.primary}
          />
        )}
      </View>

      <View
        style={[
          styles.body,
          { padding: theme.spacing.lg, gap: theme.spacing.md },
        ]}>
        <AppText variant="title">{entry.recipeTitle}</AppText>
        <AppText variant="caption">Préparé le {entry.date}</AppText>
        <RatingStars value={entry.rating} size={26} />

        <View
          style={[
            styles.commentCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.md,
            },
          ]}>
          <AppText variant="caption" weight="600">
            Commentaire
          </AppText>
          <AppText variant="body">
            {entry.comment.trim().length > 0
              ? entry.comment
              : 'Aucun commentaire ajouté.'}
          </AppText>
        </View>

        <AppButton
          title="Supprimer cette entrée"
          variant="danger"
          onPress={handleConfirmDelete}
          style={styles.deleteButton}
        />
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
    height: 240,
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
  commentCard: {
    borderWidth: 1,
    gap: 8,
  },
  deleteButton: {
    marginTop: 8,
  },
});
