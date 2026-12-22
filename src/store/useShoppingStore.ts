import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';

import type { Recipe, ShoppingItem, ShoppingStats } from '@/types';
import { scaleQuantity } from '@/utils/scaleQuantity';
import { createMMKVJSONStorage } from './storage';

const SHOPPING_PERSIST_KEY = 'cooknote-shopping';

interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
}

interface ShoppingActions {
  addRecipeIngredients: (
    userId: string,
    recipe: Recipe,
    targetServings: number,
  ) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clearAll: (userId: string) => void;
}

export type ShoppingStore = ShoppingState & ShoppingActions;

function createShoppingItemId(recipeId: string, index: number): string {
  return `shop-${recipeId}-${index}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    set => ({
      itemsByUser: {},

      addRecipeIngredients(
        userId: string,
        recipe: Recipe,
        targetServings: number,
      ): void {
        const newItems: ShoppingItem[] = recipe.ingredients.map(
          (ingredient, index) => ({
            id: createShoppingItemId(recipe.id, index),
            recipeId: recipe.id,
            recipeTitle: recipe.title,
            name: ingredient.name,
            quantity: scaleQuantity(
              ingredient.quantity,
              recipe.servings,
              targetServings,
            ),
            unit: ingredient.unit,
            checked: false,
          }),
        );

        set(state => {
          const current = state.itemsByUser[userId] ?? [];
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: [...current, ...newItems],
            },
          };
        });
      },

      toggleItem(userId: string, itemId: string): void {
        set(state => {
          const current = state.itemsByUser[userId] ?? [];
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: current.map(item =>
                item.id === itemId ? { ...item, checked: !item.checked } : item,
              ),
            },
          };
        });
      },

      removeChecked(userId: string): void {
        set(state => {
          const current = state.itemsByUser[userId] ?? [];
          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: current.filter(item => !item.checked),
            },
          };
        });
      },

      clearAll(userId: string): void {
        set(state => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [],
          },
        }));
      },
    }),
    {
      name: SHOPPING_PERSIST_KEY,
      storage: createMMKVJSONStorage<ShoppingState>(),
      partialize: (state): ShoppingState => ({
        itemsByUser: state.itemsByUser,
      }),
    },
  ),
);

export function useShoppingStats(userId: string | null): ShoppingStats {
  return useShoppingStore(
    useShallow(state => {
      const items = userId ? state.itemsByUser[userId] ?? [] : [];
      let checkedCount = 0;
      for (const item of items) {
        if (item.checked) {
          checkedCount += 1;
        }
      }
      return {
        checkedCount,
        totalCount: items.length,
      };
    }),
  );
}
