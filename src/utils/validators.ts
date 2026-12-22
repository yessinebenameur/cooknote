import type { RecipeFormData } from '@/types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;
export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 8;

export interface RecipeFormErrors {
  title?: string;
  durationMin?: string;
  servings?: string;
  ingredients?: string;
  steps?: string;
}

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Le nom est requis.';
  }
  if (trimmed.length < 2) {
    return 'Le nom doit contenir au moins 2 caractères.';
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return "L'adresse email est requise.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "L'adresse email est invalide.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length === 0) {
    return 'Le mot de passe est requis.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  return null;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (confirmPassword.length === 0) {
    return 'La confirmation du mot de passe est requise.';
  }
  if (password !== confirmPassword) {
    return 'Les mots de passe ne correspondent pas.';
  }
  return null;
}

export function validateRecipeTitle(title: string): string | null {
  const trimmed = title.trim();
  if (trimmed.length === 0) {
    return 'Le titre de la recette est requis.';
  }
  if (trimmed.length < 3) {
    return 'Le titre doit contenir au moins 3 caractères.';
  }
  return null;
}

export function validateDuration(durationMin: number): string | null {
  if (!Number.isFinite(durationMin) || durationMin <= 0) {
    return 'La durée doit être un nombre positif.';
  }
  return null;
}

export function validateServings(servings: number): string | null {
  if (
    !Number.isInteger(servings) ||
    servings < MIN_SERVINGS ||
    servings > MAX_SERVINGS
  ) {
    return `Le nombre de personnes doit être compris entre ${MIN_SERVINGS} et ${MAX_SERVINGS}.`;
  }
  return null;
}

export function validateRecipeForm(data: RecipeFormData): RecipeFormErrors {
  const errors: RecipeFormErrors = {};

  const titleError = validateRecipeTitle(data.title);
  if (titleError) {
    errors.title = titleError;
  }

  const durationError = validateDuration(data.durationMin);
  if (durationError) {
    errors.durationMin = durationError;
  }

  const servingsError = validateServings(data.servings);
  if (servingsError) {
    errors.servings = servingsError;
  }

  if (data.ingredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.';
  } else {
    const hasInvalidIngredient = data.ingredients.some(
      ingredient =>
        ingredient.name.trim().length === 0 ||
        !Number.isFinite(ingredient.quantity) ||
        ingredient.quantity <= 0,
    );
    if (hasInvalidIngredient) {
      errors.ingredients =
        'Chaque ingrédient doit avoir un nom et une quantité supérieure à 0.';
    }
  }

  const validSteps = data.steps.filter(step => step.trim().length > 0);
  if (data.steps.length === 0 || validSteps.length !== data.steps.length) {
    errors.steps = 'Ajoutez au moins une étape non vide.';
  }

  return errors;
}

export function hasRecipeFormErrors(errors: RecipeFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
