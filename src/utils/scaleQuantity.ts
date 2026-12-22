import type { Ingredient } from '@/types';

const ROUNDING_FACTOR = 100;

export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (
    !Number.isFinite(quantity) ||
    !Number.isFinite(baseServings) ||
    !Number.isFinite(targetServings) ||
    baseServings <= 0 ||
    targetServings <= 0
  ) {
    return 0;
  }

  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * ROUNDING_FACTOR) / ROUNDING_FACTOR;
}

export function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity)) {
    return '0';
  }

  if (Number.isInteger(quantity)) {
    return String(quantity);
  }

  return quantity.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
}

export function scaleIngredients(
  ingredients: readonly Ingredient[],
  baseServings: number,
  targetServings: number,
): Ingredient[] {
  return ingredients.map(ingredient => ({
    ...ingredient,
    quantity: scaleQuantity(ingredient.quantity, baseServings, targetServings),
  }));
}
