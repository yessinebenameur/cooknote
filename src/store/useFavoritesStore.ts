import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { createMMKVJSONStorage } from './storage';

const FAVORITES_PERSIST_KEY = 'cooknote-favorites';
const EMPTY_FAVORITES: string[] = [];

interface FavoritesState {
  favoritesByUser: Record<string, string[]>;
}

interface FavoritesActions {
  toggleFavorite: (userId: string, recipeId: string) => void;
  clearUserFavorites: (userId: string) => void;
}

export type FavoritesStore = FavoritesState & FavoritesActions;

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    set => ({
      favoritesByUser: {},

      toggleFavorite(userId: string, recipeId: string): void {
        set(state => {
          const current = state.favoritesByUser[userId] ?? [];
          const exists = current.includes(recipeId);
          const next = exists
            ? current.filter(id => id !== recipeId)
            : [...current, recipeId];

          return {
            favoritesByUser: {
              ...state.favoritesByUser,
              [userId]: next,
            },
          };
        });
      },

      clearUserFavorites(userId: string): void {
        set(state => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: [],
          },
        }));
      },
    }),
    {
      name: FAVORITES_PERSIST_KEY,
      storage: createMMKVJSONStorage<FavoritesState>(),
      partialize: (state): FavoritesState => ({
        favoritesByUser: state.favoritesByUser,
      }),
    },
  ),
);

export function useUserFavorites(userId: string | null): string[] {
  return useFavoritesStore(state => {
    if (!userId) {
      return EMPTY_FAVORITES;
    }
    return state.favoritesByUser[userId] ?? EMPTY_FAVORITES;
  });
}
