import type { NavigatorScreenParams } from '@react-navigation/native';

import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  CategoryRecipes: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type MyRecipesStackParamList = {
  MyRecipesList: undefined;
  RecipeForm: { recipeId?: string };
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalList: undefined;
  JournalForm: { scannedRecipeId?: string };
  JournalDetail: { entryId: string };
};

export type AppTabParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<AppTabParamList>;
  Profile: undefined;
  QRScannerModal: { onScanRoute?: 'JournalForm' };
};
