import rawRecipes from '../../assets/data/recipes.json';
import type { Category, Recipe, RecipeFilterParams } from '@/types';
import { isRecipeArray } from '@/utils/guards';

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;

export class RecipeNotFoundError extends Error {
  public readonly recipeId: string;

  constructor(recipeId: string) {
    super(`Recette introuvable : ${recipeId}`);
    this.name = 'RecipeNotFoundError';
    this.recipeId = recipeId;
  }
}

export class SimulatedError extends Error {
  constructor() {
    super('Erreur simulée lors du chargement du catalogue.');
    this.name = 'SimulatedError';
  }
}

function loadCatalog(): readonly Recipe[] {
  const data: unknown = rawRecipes;
  if (!isRecipeArray(data)) {
    throw new Error('Le fichier recipes.json contient des données invalides.');
  }
  return data;
}

const catalog: readonly Recipe[] = loadCatalog();

let simulateErrorsEnabled = false;
let requestCounter = 0;

function cloneRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    ingredients: recipe.ingredients.map(ingredient => ({ ...ingredient })),
    steps: [...recipe.steps],
  };
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function getRandomDelayMs(): number {
  return (
    Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS
  );
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

async function simulateRequest(): Promise<void> {
  requestCounter += 1;
  await wait(getRandomDelayMs());

  if (simulateErrorsEnabled && requestCounter % 3 === 0) {
    throw new SimulatedError();
  }
}

export function setSimulateErrors(enabled: boolean): void {
  simulateErrorsEnabled = enabled;
}

export function getSimulateErrors(): boolean {
  return simulateErrorsEnabled;
}

export function resetRequestCounter(): void {
  requestCounter = 0;
}

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateRequest();
    return catalog.map(cloneRecipe);
  },

  async getById(id: string): Promise<Recipe> {
    await simulateRequest();
    const found = catalog.find(recipe => recipe.id === id);
    if (!found) {
      throw new RecipeNotFoundError(id);
    }
    return cloneRecipe(found);
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateRequest();
    return catalog
      .filter(recipe => recipe.category === category)
      .map(cloneRecipe);
  },

  async getRandom(): Promise<Recipe> {
    await simulateRequest();
    const index = Math.floor(Math.random() * catalog.length);
    const recipe = catalog[index];
    if (!recipe) {
      throw new RecipeNotFoundError('random');
    }
    return cloneRecipe(recipe);
  },

  async search(params: RecipeFilterParams): Promise<Recipe[]> {
    await simulateRequest();
    const normalizedQuery = params.query ? normalizeText(params.query) : '';

    return catalog
      .filter(recipe => {
        if (params.category && recipe.category !== params.category) {
          return false;
        }
        if (params.difficulty && recipe.difficulty !== params.difficulty) {
          return false;
        }
        if (
          params.maxDurationMin !== undefined &&
          recipe.durationMin > params.maxDurationMin
        ) {
          return false;
        }
        if (normalizedQuery.length > 0) {
          const titleMatches = normalizeText(recipe.title).includes(
            normalizedQuery,
          );
          const ingredientMatches = recipe.ingredients.some(ingredient =>
            normalizeText(ingredient.name).includes(normalizedQuery),
          );
          return titleMatches || ingredientMatches;
        }
        return true;
      })
      .map(cloneRecipe);
  },
};
