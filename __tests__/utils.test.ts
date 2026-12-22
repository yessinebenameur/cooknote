import {
  isCategory,
  isDifficulty,
  isRating,
  isRecipe,
} from '@/utils/guards';
import {
  formatQuantity,
  scaleIngredients,
  scaleQuantity,
} from '@/utils/scaleQuantity';
import {
  validateConfirmPassword,
  validateDuration,
  validateEmail,
  validateName,
  validatePassword,
  validateRecipeTitle,
  validateServings,
} from '@/utils/validators';

describe('guards', () => {
  it('validates categories, difficulties, and ratings', () => {
    expect(isCategory('plat')).toBe(true);
    expect(isCategory('inconnu')).toBe(false);
    expect(isDifficulty('facile')).toBe(true);
    expect(isDifficulty('expert')).toBe(false);
    expect(isRating(1)).toBe(true);
    expect(isRating(5)).toBe(true);
    expect(isRating(6)).toBe(false);
    expect(isRating(2.5)).toBe(false);
  });

  it('validates Recipe objects accurately', () => {
    expect(
      isRecipe({
        id: 'recipe-test',
        title: 'Pâtes au beurre',
        category: 'plat',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: 'pates.jpg',
        ingredients: [{ name: 'Pâtes', quantity: 200, unit: 'g' }],
        steps: ['Cuire les pâtes.'],
      }),
    ).toBe(true);

    expect(isRecipe(null)).toBe(false);
    expect(isRecipe({ id: 'bad' })).toBe(false);
    expect(
      isRecipe({
        id: 'recipe-bad-qty',
        title: 'Test',
        category: 'plat',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: 'test.jpg',
        ingredients: [{ name: 'Sel', quantity: -1, unit: 'g' }],
        steps: ['Étape 1'],
      }),
    ).toBe(false);
  });
});

describe('scaleQuantity', () => {
  it('scales quantities and avoids floating point noise', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(100, 3, 1)).toBe(33.33);
    expect(scaleQuantity(1, 0, 2)).toBe(0);
    expect(scaleQuantity(1, 2, 0)).toBe(0);
  });

  it('formats quantities cleanly', () => {
    expect(formatQuantity(2)).toBe('2');
    expect(formatQuantity(1.5)).toBe('1,5');
    expect(formatQuantity(33.33)).toBe('33,33');
  });

  it('scales an ingredient list without mutating the source', () => {
    const source = [{ name: 'Farine', quantity: 100, unit: 'g' }];
    const scaled = scaleIngredients(source, 2, 6);
    expect(scaled).toEqual([{ name: 'Farine', quantity: 300, unit: 'g' }]);
    expect(source[0]?.quantity).toBe(100);
  });
});

describe('validators', () => {
  it('validates user auth fields', () => {
    expect(validateName('')).not.toBeNull();
    expect(validateName('A')).not.toBeNull();
    expect(validateName('Yassine')).toBeNull();

    expect(validateEmail('')).not.toBeNull();
    expect(validateEmail('not-an-email')).not.toBeNull();
    expect(validateEmail('etudiant@cooknote.local')).toBeNull();

    expect(validatePassword('short')).not.toBeNull();
    expect(validatePassword('motdepasse')).toBeNull();

    expect(validateConfirmPassword('motdepasse', 'autre')).not.toBeNull();
    expect(validateConfirmPassword('motdepasse', 'motdepasse')).toBeNull();
  });

  it('validates recipe fields', () => {
    expect(validateRecipeTitle('ab')).not.toBeNull();
    expect(validateRecipeTitle('Pâtes')).toBeNull();
    expect(validateDuration(0)).not.toBeNull();
    expect(validateDuration(15)).toBeNull();
    expect(validateServings(0)).not.toBeNull();
    expect(validateServings(9)).not.toBeNull();
    expect(validateServings(4)).toBeNull();
  });
});
