import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { recipeRepository, setSimulateErrors } from '@/repositories';
import type { AsyncStatus, Recipe, RecipeFormData } from '@/types';
import { createMMKVJSONStorage } from './storage';

const RECIPES_PERSIST_KEY = 'cooknote-recipes';

interface RecipesState {
  catalog: Recipe[];
  randomRecipe: Recipe | null;
  customRecipesByUser: Record<string, Recipe[]>;
  status: AsyncStatus;
  error: string | null;
  simulateErrors: boolean;
}

interface RecipesActions {
  loadCatalog: () => Promise<void>;
  loadRandomRecipe: () => Promise<void>;
  addCustomRecipe: (userId: string, data: RecipeFormData) => Recipe;
  updateCustomRecipe: (
    userId: string,
    id: string,
    data: RecipeFormData,
  ) => void;
  deleteCustomRecipe: (userId: string, id: string) => void;
  toggleSimulateErrors: () => void;
}

export type RecipesStore = RecipesState & RecipesActions;

type PersistedRecipesState = Pick<
  RecipesState,
  'customRecipesByUser' | 'simulateErrors'
>;

function createRecipeId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Une erreur est survenue lors du chargement des recettes.';
}

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => ({
      catalog: [],
      randomRecipe: null,
      customRecipesByUser: {},
      status: 'idle',
      error: null,
      simulateErrors: false,

      async loadCatalog(): Promise<void> {
        set({ status: 'loading', error: null });
        try {
          const catalog = await recipeRepository.getAll();
          set({ catalog, status: 'success', error: null });
        } catch (error: unknown) {
          set({ status: 'error', error: getErrorMessage(error) });
        }
      },

      async loadRandomRecipe(): Promise<void> {
        set({ status: 'loading', error: null });
        try {
          const randomRecipe = await recipeRepository.getRandom();
          set({ randomRecipe, status: 'success', error: null });
        } catch (error: unknown) {
          set({ status: 'error', error: getErrorMessage(error) });
        }
      },

      addCustomRecipe(userId: string, data: RecipeFormData): Recipe {
        const newRecipe: Recipe = {
          ...data,
          id: createRecipeId(),
          ingredients: data.ingredients.map(ingredient => ({ ...ingredient })),
          steps: [...data.steps],
          isCustom: true,
        };

        set(state => {
          const userRecipes = state.customRecipesByUser[userId] ?? [];
          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: [newRecipe, ...userRecipes],
            },
          };
        });

        return newRecipe;
      },

      updateCustomRecipe(
        userId: string,
        id: string,
        data: RecipeFormData,
      ): void {
        set(state => {
          const userRecipes = state.customRecipesByUser[userId] ?? [];
          const updatedRecipes = userRecipes.map(recipe =>
            recipe.id === id
              ? {
                  ...data,
                  id,
                  ingredients: data.ingredients.map(ingredient => ({
                    ...ingredient,
                  })),
                  steps: [...data.steps],
                  isCustom: true,
                }
              : recipe,
          );

          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: updatedRecipes,
            },
          };
        });
      },

      deleteCustomRecipe(userId: string, id: string): void {
        set(state => {
          const userRecipes = state.customRecipesByUser[userId] ?? [];
          return {
            customRecipesByUser: {
              ...state.customRecipesByUser,
              [userId]: userRecipes.filter(recipe => recipe.id !== id),
            },
          };
        });
      },

      toggleSimulateErrors(): void {
        const nextValue = !get().simulateErrors;
        setSimulateErrors(nextValue);
        set({ simulateErrors: nextValue });
      },
    }),
    {
      name: RECIPES_PERSIST_KEY,
      storage: createMMKVJSONStorage<PersistedRecipesState>(),
      partialize: (state): PersistedRecipesState => ({
        customRecipesByUser: state.customRecipesByUser,
        simulateErrors: state.simulateErrors,
      }),
      onRehydrateStorage: () => state => {
        if (state) {
          setSimulateErrors(state.simulateErrors);
        }
      },
    },
  ),
);
