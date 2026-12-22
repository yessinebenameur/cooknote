import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { recipeRepository, setSimulateErrors } from '@/repositories';
import type {
  AsyncStatus,
  Category,
  Recipe,
  RecipeFormData,
} from '@/types';
import { createMMKVJSONStorage } from './storage';

const RECIPES_PERSIST_KEY = 'cooknote-recipes';
const EMPTY_RECIPES: Recipe[] = [];

interface RecipesState {
  catalog: Recipe[];
  categoryRecipes: Partial<Record<Category, Recipe[]>>;
  categoryStatus: AsyncStatus;
  categoryError: string | null;
  randomRecipe: Recipe | null;
  randomStatus: AsyncStatus;
  customRecipesByUser: Record<string, Recipe[]>;
  status: AsyncStatus;
  error: string | null;
  simulateErrors: boolean;
}

interface RecipesActions {
  loadCatalog: () => Promise<void>;
  loadByCategory: (category: Category) => Promise<void>;
  loadRandomRecipe: () => Promise<void>;
  getRecipeById: (id: string) => Promise<Recipe>;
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
      categoryRecipes: {},
      categoryStatus: 'idle',
      categoryError: null,
      randomRecipe: null,
      randomStatus: 'idle',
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

      async loadByCategory(category: Category): Promise<void> {
        set({ categoryStatus: 'loading', categoryError: null });
        try {
          const recipes = await recipeRepository.getByCategory(category);
          set(state => ({
            categoryRecipes: {
              ...state.categoryRecipes,
              [category]: recipes,
            },
            categoryStatus: 'success',
            categoryError: null,
          }));
        } catch (error: unknown) {
          set({
            categoryStatus: 'error',
            categoryError: getErrorMessage(error),
          });
        }
      },

      async loadRandomRecipe(): Promise<void> {
        set({ randomStatus: 'loading', error: null });
        try {
          const randomRecipe = await recipeRepository.getRandom();
          set({ randomRecipe, randomStatus: 'success', error: null });
        } catch (error: unknown) {
          set({ randomStatus: 'error', error: getErrorMessage(error) });
        }
      },

      async getRecipeById(id: string): Promise<Recipe> {
        const state = get();
        const fromCatalog = state.catalog.find(recipe => recipe.id === id);
        if (fromCatalog) {
          return fromCatalog;
        }

        for (const list of Object.values(state.customRecipesByUser)) {
          const fromCustom = list.find(recipe => recipe.id === id);
          if (fromCustom) {
            return fromCustom;
          }
        }

        return recipeRepository.getById(id);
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

export function useUserCustomRecipes(userId: string | null): Recipe[] {
  return useRecipesStore(state => {
    if (!userId) {
      return EMPTY_RECIPES;
    }
    return state.customRecipesByUser[userId] ?? EMPTY_RECIPES;
  });
}
