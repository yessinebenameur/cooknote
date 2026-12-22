import React, { useMemo } from 'react';
import {
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  View,
  type SectionListData,
  type SectionListRenderItemInfo,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';

import { AppButton, AppText } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import {
  useCurrentUser,
  useShoppingStats,
  useShoppingStore,
} from '@/store';
import { useTheme } from '@/theme';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

const EMPTY_ITEMS: ShoppingItem[] = [];

interface ShoppingSection {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
}

export function ShoppingListScreen() {
  const { theme } = useTheme();
  const currentUser = useCurrentUser();
  const userId = currentUser?.id ?? null;

  const items = useShoppingStore(state =>
    userId ? state.itemsByUser[userId] ?? EMPTY_ITEMS : EMPTY_ITEMS,
  );
  const { toggleItem, removeChecked, clearAll } = useShoppingStore(
    useShallow(state => ({
      toggleItem: state.toggleItem,
      removeChecked: state.removeChecked,
      clearAll: state.clearAll,
    })),
  );
  const { checkedCount, totalCount } = useShoppingStats(userId);

  const sections = useMemo<ShoppingSection[]>(() => {
    const grouped = new Map<string, ShoppingSection>();

    for (const item of items) {
      const existing = grouped.get(item.recipeId);
      if (existing) {
        existing.data.push(item);
      } else {
        grouped.set(item.recipeId, {
          recipeId: item.recipeId,
          title: item.recipeTitle,
          data: [item],
        });
      }
    }

    return Array.from(grouped.values());
  }, [items]);

  const handleRemoveChecked = (): void => {
    if (!userId || checkedCount === 0) {
      return;
    }
    removeChecked(userId);
  };

  const handleClearAll = (): void => {
    if (!userId || totalCount === 0) {
      return;
    }

    Alert.alert(
      'Vider la liste',
      'Voulez-vous vraiment supprimer tous les articles de votre liste de courses ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout vider',
          style: 'destructive',
          onPress: () => clearAll(userId),
        },
      ],
    );
  };

  const renderSectionHeader = ({
    section,
  }: {
    section: SectionListData<ShoppingItem, ShoppingSection>;
  }) => (
    <View
      style={[
        styles.sectionHeader,
        {
          backgroundColor: theme.colors.background,
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.xs + 2,
        },
      ]}>
      <AppText variant="subheading" color={theme.colors.primary}>
        {section.title}
      </AppText>
    </View>
  );

  const renderItem = ({
    item,
  }: SectionListRenderItemInfo<ShoppingItem, ShoppingSection>) => (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      accessibilityLabel={`${item.name}, ${formatQuantity(item.quantity)} ${item.unit}`}
      onPress={() => {
        if (userId) {
          toggleItem(userId, item.id);
        }
      }}
      style={[
        styles.itemRow,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md - 2,
        },
      ]}>
      <Ionicons
        name={item.checked ? 'checkbox' : 'square-outline'}
        size={24}
        color={
          item.checked ? theme.colors.success : theme.colors.textSecondary
        }
      />
      <AppText
        variant="body"
        color={
          item.checked ? theme.colors.textSecondary : theme.colors.textPrimary
        }
        style={[
          styles.itemName,
          item.checked ? styles.strikethrough : null,
        ]}>
        {item.name}
      </AppText>
      <AppText
        variant="caption"
        weight="600"
        color={
          item.checked ? theme.colors.textSecondary : theme.colors.primary
        }
        style={item.checked ? styles.strikethrough : null}>
        {formatQuantity(item.quantity)} {item.unit}
      </AppText>
    </Pressable>
  );

  return (
    <AppLayout
      scrollable={false}
      edges={['bottom', 'left', 'right']}
      contentContainerStyle={styles.screenPadding}>
      <View
        style={[
          styles.summaryCard,
          {
            marginHorizontal: theme.spacing.md,
            marginTop: theme.spacing.md,
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
            padding: theme.spacing.md,
          },
        ]}>
        <View style={styles.summaryTop}>
          <AppText variant="subheading">
            {checkedCount} / {totalCount} articles achetés
          </AppText>
          {totalCount > 0 ? (
            <AppText variant="caption" weight="600" color={theme.colors.success}>
              {Math.round((checkedCount / totalCount) * 100)} %
            </AppText>
          ) : null}
        </View>

        {totalCount > 0 ? (
          <View style={styles.actionsRow}>
            <AppButton
              title="Supprimer les cochés"
              variant="secondary"
              disabled={checkedCount === 0}
              fullWidth={false}
              onPress={handleRemoveChecked}
              style={styles.actionButton}
            />
            <AppButton
              title="Tout vider"
              variant="danger"
              fullWidth={false}
              onPress={handleClearAll}
              style={styles.actionButton}
            />
          </View>
        ) : null}
      </View>

      <SectionList<ShoppingItem, ShoppingSection>
        sections={sections}
        keyExtractor={item => item.id}
        renderSectionHeader={renderSectionHeader}
        renderItem={renderItem}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="Votre liste est vide"
            message="Ouvrez une recette et appuyez sur « Ajouter à ma liste de courses »."
            iconName="cart-outline"
          />
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: theme.spacing.md },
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
  summaryCard: {
    borderWidth: 1,
    gap: 12,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  sectionHeader: {
    width: '100%',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemName: {
    flex: 1,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
});
