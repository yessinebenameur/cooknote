export const CATEGORIES = [
  'entree',
  'plat',
  'dessert',
  'petit-dejeuner',
  'snack',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrée',
  plat: 'Plat',
  dessert: 'Dessert',
  'petit-dejeuner': 'Petit-déjeuner',
  snack: 'Snack',
};

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  isCustom?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface ShoppingItem {
  id: string;
  recipeId: string;
  recipeTitle: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

export type Rating = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  date: string;
  rating: Rating;
  comment: string;
}

export interface RecipeFilterParams {
  query?: string;
  category?: Category;
  difficulty?: Difficulty;
  maxDurationMin?: number;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export type RecipeFormData = Omit<Recipe, 'id' | 'isCustom'>;

export interface ShoppingStats {
  checkedCount: number;
  totalCount: number;
}
