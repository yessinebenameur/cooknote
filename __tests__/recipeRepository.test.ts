import {
  RecipeNotFoundError,
  recipeRepository,
  resetRequestCounter,
  setSimulateErrors,
  SimulatedError,
} from '@/repositories';
import { CATEGORIES } from '@/types';
import { isRecipe } from '@/utils/guards';

describe('recipeRepository', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    setSimulateErrors(false);
    resetRequestCounter();
  });

  afterEach(() => {
    jest.useRealTimers();
    setSimulateErrors(false);
    resetRequestCounter();
  });

  async function resolveWithTimers<T>(promise: Promise<T>): Promise<T> {
    const resultPromise = promise.then(
      value => ({ ok: true as const, value }),
      (error: unknown) => ({ ok: false as const, error }),
    );
    await jest.advanceTimersByTimeAsync(1000);
    const outcome = await resultPromise;
    if (!outcome.ok) {
      throw outcome.error;
    }
    return outcome.value;
  }

  it('loads at least 20 valid unique recipes across all 5 categories', async () => {
    const recipes = await resolveWithTimers(recipeRepository.getAll());
    expect(recipes.length).toBeGreaterThanOrEqual(20);
    expect(recipes.every(isRecipe)).toBe(true);

    const uniqueIds = new Set(recipes.map(recipe => recipe.id));
    expect(uniqueIds.size).toBe(recipes.length);

    for (const category of CATEGORIES) {
      expect(recipes.some(recipe => recipe.category === category)).toBe(true);
    }
  });

  it('returns cloned recipes so callers cannot mutate the catalog', async () => {
    const first = await resolveWithTimers(recipeRepository.getById('recipe-01'));
    first.title = 'Modified';
    const second = await resolveWithTimers(
      recipeRepository.getById('recipe-01'),
    );
    expect(second.title).not.toBe('Modified');
  });

  it('throws RecipeNotFoundError for unknown IDs', async () => {
    await expect(
      resolveWithTimers(recipeRepository.getById('does-not-exist')),
    ).rejects.toBeInstanceOf(RecipeNotFoundError);
  });

  it('filters by category, difficulty, duration, and accent-insensitive query', async () => {
    const desserts = await resolveWithTimers(
      recipeRepository.getByCategory('dessert'),
    );
    expect(desserts.length).toBeGreaterThan(0);
    expect(desserts.every(recipe => recipe.category === 'dessert')).toBe(true);

    const pates = await resolveWithTimers(
      recipeRepository.search({ query: 'pates' }),
    );
    expect(pates.some(recipe => recipe.id === 'recipe-05')).toBe(true);

    const oeuf = await resolveWithTimers(
      recipeRepository.search({ query: 'oeuf' }),
    );
    expect(oeuf.length).toBeGreaterThan(0);

    const quickEasy = await resolveWithTimers(
      recipeRepository.search({ difficulty: 'facile', maxDurationMin: 10 }),
    );
    expect(quickEasy.length).toBeGreaterThan(0);
    expect(
      quickEasy.every(
        recipe => recipe.difficulty === 'facile' && recipe.durationMin <= 10,
      ),
    ).toBe(true);
  });

  it('returns a valid recipe from getRandom()', async () => {
    const recipe = await resolveWithTimers(recipeRepository.getRandom());
    expect(isRecipe(recipe)).toBe(true);
  });

  it('fails every 3rd request when error simulation is enabled', async () => {
    setSimulateErrors(true);
    await expect(
      resolveWithTimers(recipeRepository.getAll()),
    ).resolves.toBeDefined();
    await expect(
      resolveWithTimers(recipeRepository.getAll()),
    ).resolves.toBeDefined();
    await expect(
      resolveWithTimers(recipeRepository.getAll()),
    ).rejects.toBeInstanceOf(SimulatedError);
  });
});
