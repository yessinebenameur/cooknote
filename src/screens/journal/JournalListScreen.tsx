import React from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppText } from '@/components/atoms';
import {
  EmptyState,
  isLocalImageUri,
  RatingStars,
} from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import type { JournalStackParamList } from '@/navigation/types';
import { useCurrentUser, useJournalStore } from '@/store';
import { useTheme } from '@/theme';
import type { JournalEntry } from '@/types';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;

const EMPTY_ENTRIES: JournalEntry[] = [];

export function JournalListScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const entries = useJournalStore(state =>
    userId ? state.entriesByUser[userId] ?? EMPTY_ENTRIES : EMPTY_ENTRIES,
  );

  const renderEntry = ({ item }: ListRenderItemInfo<JournalEntry>) => {
    const hasPhoto = isLocalImageUri(item.photoUri);

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Voir l'entrée ${item.recipeTitle}`}
        onPress={() =>
          navigation.navigate('JournalDetail', { entryId: item.id })
        }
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
            styles.thumbnailBox,
            { backgroundColor: theme.colors.primarySoft },
          ]}>
          {hasPhoto ? (
            <Image
              source={{ uri: item.photoUri }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="camera-outline"
              size={28}
              color={theme.colors.primary}
            />
          )}
        </View>

        <View style={styles.cardBody}>
          <AppText variant="subheading" numberOfLines={1}>
            {item.recipeTitle}
          </AppText>
          <AppText variant="caption">{item.date}</AppText>
          <RatingStars value={item.rating} size={16} />
          {item.comment.trim().length > 0 ? (
            <AppText
              variant="caption"
              color={theme.colors.textPrimary}
              numberOfLines={2}>
              {item.comment}
            </AppText>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <AppLayout
      scrollable={false}
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.screenPadding}>
      <FlatList
        data={entries}
        keyExtractor={item => item.id}
        renderItem={renderEntry}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="Votre carnet est vide"
            message="Immortalisez vos plats réalisés avec photo, note et commentaire."
            iconName="journal-outline"
            actionLabel="Nouvelle entrée"
            onAction={() => navigation.navigate('JournalForm', {})}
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
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  thumbnailBox: {
    width: 100,
    minHeight: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    padding: 12,
    gap: 5,
    justifyContent: 'center',
  },
});
