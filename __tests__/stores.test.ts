jest.mock('react-native-mmkv', () => {
  const store = new Map<string, string>();
  return {
    createMMKV: () => ({
      getString: (key: string): string | undefined => store.get(key),
      set: (key: string, value: string): void => {
        store.set(key, value);
      },
      remove: (key: string): boolean => store.delete(key),
      clearAll: (): void => {
        store.clear();
      },
    }),
  };
});

jest.mock('react-native-quick-crypto', () => {
  const nodeCrypto = jest.requireActual('crypto') as Record<string, unknown>;
  const nodeBuffer = jest.requireActual('buffer') as Record<string, unknown>;
  return {
    Buffer: nodeBuffer.Buffer,
    createHash: nodeCrypto.createHash,
    randomBytes: nodeCrypto.randomBytes,
    timingSafeEqual: nodeCrypto.timingSafeEqual,
  };
});

import {
  useAuthStore,
  useFavoritesStore,
  useJournalStore,
  useRecipesStore,
  useShoppingStore,
} from '@/store';
import { getSimulateErrors, resetRequestCounter, setSimulateErrors } from '@/repositories';
import type { Recipe, RecipeFormData } from '@/types';
import { hashPassword, verifyPassword } from '@/utils/crypto';

const sampleRecipe: Recipe = {
  id: 'recipe-test-1',
  title: 'Pâtes test',
  category: 'plat',
  difficulty: 'facile',
  durationMin: 15,
  servings: 2,
  image: 'pates.jpg',
  ingredients: [
    { name: 'Pâtes', quantity: 200, unit: 'g' },
    { name: 'Beurre', quantity: 20, unit: 'g' },
  ],
  steps: ['Cuire les pâtes.'],
};

const sampleFormData: RecipeFormData = {
  title: 'Recette perso',
  category: 'snack',
  difficulty: 'facile',
  durationMin: 10,
  servings: 1,
  image: 'file:///local/photo.jpg',
  ingredients: [{ name: 'Pain', quantity: 2, unit: 'tranche(s)' }],
  steps: ['Griller le pain.'],
};

describe('crypto utils', () => {
  it('hashes passwords with random salts and verifies accurately', () => {
    const hash1 = hashPassword('secret123');
    const hash2 = hashPassword('secret123');

    expect(hash1).not.toBe('secret123');
    expect(hash1).not.toBe(hash2);
    expect(verifyPassword('secret123', hash1)).toBe(true);
    expect(verifyPassword('wrongpass', hash1)).toBe(false);
    expect(verifyPassword('secret123', 'malformed')).toBe(false);
    expect(verifyPassword('secret123', ':abcd')).toBe(false);
  });

  it('supports deterministic hashing when explicit salt is provided', () => {
    const h1 = hashPassword('secret123', 'fixed-salt');
    const h2 = hashPassword('secret123', 'fixed-salt');
    expect(h1).toBe(h2);
    expect(verifyPassword('secret123', h1)).toBe(true);
  });
});

describe('Zustand stores with per-user isolation', () => {
  beforeEach(() => {
    useAuthStore.setState({
      users: [],
      currentUserId: null,
      status: 'idle',
      error: null,
    });
    useRecipesStore.setState({
      catalog: [],
      randomRecipe: null,
      customRecipesByUser: {},
      status: 'idle',
      error: null,
      simulateErrors: false,
    });
    useFavoritesStore.setState({ favoritesByUser: {} });
    useShoppingStore.setState({ itemsByUser: {} });
    useJournalStore.setState({ entriesByUser: {} });
    setSimulateErrors(false);
    resetRequestCounter();
  });

  it('registers, rejects duplicate email, logs out, and logs in with generic error', async () => {
    const ok = await useAuthStore
      .getState()
      .register('Alice', 'Alice@CookNote.local', 'password123');
    expect(ok).toBe(true);
    const alice = useAuthStore.getState().users[0];
    expect(alice).toBeDefined();
    expect(alice?.passwordHash).not.toBe('password123');
    expect(useAuthStore.getState().currentUserId).toBe(alice?.id);

    const dup = await useAuthStore
      .getState()
      .register('Alice 2', 'alice@cooknote.local', 'otherpass1');
    expect(dup).toBe(false);
    expect(useAuthStore.getState().error).not.toBeNull();

    useAuthStore.getState().logout();
    expect(useAuthStore.getState().currentUserId).toBeNull();

    const badLogin = await useAuthStore
      .getState()
      .login('alice@cooknote.local', 'wrongpass');
    expect(badLogin).toBe(false);
    expect(useAuthStore.getState().error).toBe('Identifiants incorrects');

    const goodLogin = await useAuthStore
      .getState()
      .login('ALICE@cooknote.local', 'password123');
    expect(goodLogin).toBe(true);
    expect(useAuthStore.getState().currentUserId).toBe(alice?.id);
  });

  it('isolates custom recipes per user and syncs simulateErrors toggle', () => {
    const created = useRecipesStore
      .getState()
      .addCustomRecipe('user-a', sampleFormData);
    expect(created.isCustom).toBe(true);
    expect(useRecipesStore.getState().customRecipesByUser['user-a']).toHaveLength(1);
    expect(useRecipesStore.getState().customRecipesByUser['user-b']).toBeUndefined();

    useRecipesStore.getState().updateCustomRecipe('user-a', created.id, {
      ...sampleFormData,
      title: 'Recette modifiée',
    });
    expect(
      useRecipesStore.getState().customRecipesByUser['user-a']?.[0]?.title,
    ).toBe('Recette modifiée');

    useRecipesStore.getState().deleteCustomRecipe('user-b', created.id);
    expect(useRecipesStore.getState().customRecipesByUser['user-a']).toHaveLength(1);

    useRecipesStore.getState().deleteCustomRecipe('user-a', created.id);
    expect(useRecipesStore.getState().customRecipesByUser['user-a']).toHaveLength(0);

    useRecipesStore.getState().toggleSimulateErrors();
    expect(useRecipesStore.getState().simulateErrors).toBe(true);
    expect(getSimulateErrors()).toBe(true);
  });

  it('isolates favorites, shopping items, and journal entries per user', () => {
    useFavoritesStore.getState().toggleFavorite('user-a', 'recipe-01');
    expect(useFavoritesStore.getState().favoritesByUser['user-a']).toEqual([
      'recipe-01',
    ]);
    expect(useFavoritesStore.getState().favoritesByUser['user-b']).toBeUndefined();

    useFavoritesStore.getState().clearUserFavorites('user-b');
    expect(useFavoritesStore.getState().favoritesByUser['user-a']).toEqual([
      'recipe-01',
    ]);

    useShoppingStore
      .getState()
      .addRecipeIngredients('user-a', sampleRecipe, 4);
    const itemsA = useShoppingStore.getState().itemsByUser['user-a'] ?? [];
    expect(itemsA).toHaveLength(2);
    expect(itemsA[0]?.quantity).toBe(400);
    expect(useShoppingStore.getState().itemsByUser['user-b']).toBeUndefined();

    const firstItemId = itemsA[0]?.id;
    if (firstItemId) {
      useShoppingStore.getState().toggleItem('user-a', firstItemId);
    }
    expect(
      useShoppingStore.getState().itemsByUser['user-a']?.[0]?.checked,
    ).toBe(true);

    useShoppingStore.getState().removeChecked('user-a');
    expect(useShoppingStore.getState().itemsByUser['user-a']).toHaveLength(1);

    useShoppingStore.getState().clearAll('user-a');
    expect(useShoppingStore.getState().itemsByUser['user-a']).toHaveLength(0);

    const entry = useJournalStore.getState().addEntry('user-a', {
      recipeId: 'recipe-01',
      recipeTitle: 'Salade',
      photoUri: 'file:///local/entry.jpg',
      date: '2026-12-22',
      rating: 4,
      comment: 'Très bon !',
    });
    expect(useJournalStore.getState().entriesByUser['user-a']).toHaveLength(1);
    expect(useJournalStore.getState().entriesByUser['user-b']).toBeUndefined();

    useJournalStore.getState().deleteEntry('user-b', entry.id);
    expect(useJournalStore.getState().entriesByUser['user-a']).toHaveLength(1);

    useJournalStore.getState().deleteEntry('user-a', entry.id);
    expect(useJournalStore.getState().entriesByUser['user-a']).toHaveLength(0);
  });
});
