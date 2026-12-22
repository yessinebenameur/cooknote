import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { CategoryRecipesScreen } from '@/screens/discover/CategoryRecipesScreen';
import { DiscoverHomeScreen } from '@/screens/discover/DiscoverHomeScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalFormScreen } from '@/screens/journal/JournalFormScreen';
import { JournalListScreen } from '@/screens/journal/JournalListScreen';
import { MyRecipesListScreen } from '@/screens/myRecipes/MyRecipesListScreen';
import { RecipeFormScreen } from '@/screens/myRecipes/RecipeFormScreen';
import { ShoppingListScreen } from '@/screens/shopping/ShoppingListScreen';
import { useTheme } from '@/theme';
import { CATEGORY_LABELS } from '@/types';
import type {
  AppTabParamList,
  DiscoverStackParamList,
  JournalStackParamList,
  MyRecipesStackParamList,
  RootStackParamList,
} from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();
const DiscoverStackNav = createNativeStackNavigator<DiscoverStackParamList>();
const MyRecipesStackNav = createNativeStackNavigator<MyRecipesStackParamList>();
const JournalStackNav = createNativeStackNavigator<JournalStackParamList>();

function ProfileHeaderButton() {
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le profil"
      hitSlop={8}
      onPress={() => navigation.navigate('Profile')}
      style={styles.headerButton}>
      <Ionicons
        name="person-circle-outline"
        size={26}
        color={theme.colors.textPrimary}
      />
    </Pressable>
  );
}

interface TabIconProps {
  routeName: keyof AppTabParamList;
  focused: boolean;
  color: string;
  size: number;
}

function getTabIconName(
  routeName: keyof AppTabParamList,
  focused: boolean,
): string {
  switch (routeName) {
    case 'DiscoverTab':
      return focused ? 'compass' : 'compass-outline';
    case 'MyRecipesTab':
      return focused ? 'book' : 'book-outline';
    case 'ShoppingTab':
      return focused ? 'cart' : 'cart-outline';
    case 'JournalTab':
      return focused ? 'journal' : 'journal-outline';
  }
}

function renderTabIcon({ routeName, focused, color, size }: TabIconProps) {
  return (
    <Ionicons
      name={getTabIconName(routeName, focused)}
      size={size}
      color={color}
    />
  );
}

function renderProfileButton() {
  return <ProfileHeaderButton />;
}

function MyRecipesHeaderRight() {
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<MyRecipesStackParamList>>();

  return (
    <View style={styles.headerRightRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Créer une recette"
        hitSlop={8}
        onPress={() => navigation.navigate('RecipeForm', {})}
        style={styles.headerButton}>
        <Ionicons name="add-circle-outline" size={26} color={theme.colors.primary} />
      </Pressable>
      <ProfileHeaderButton />
    </View>
  );
}

function renderMyRecipesHeaderRight() {
  return <MyRecipesHeaderRight />;
}

function JournalHeaderRight() {
  const { theme } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<JournalStackParamList>>();

  return (
    <View style={styles.headerRightRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nouvelle entrée du carnet"
        hitSlop={8}
        onPress={() => navigation.navigate('JournalForm', {})}
        style={styles.headerButton}>
        <Ionicons name="add-circle-outline" size={26} color={theme.colors.primary} />
      </Pressable>
      <ProfileHeaderButton />
    </View>
  );
}

function renderJournalHeaderRight() {
  return <JournalHeaderRight />;
}

function DiscoverStack() {
  const { theme } = useTheme();

  return (
    <DiscoverStackNav.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <DiscoverStackNav.Screen
        name="DiscoverHome"
        component={DiscoverHomeScreen}
        options={{
          title: 'Découvrir',
          headerRight: renderProfileButton,
        }}
      />
      <DiscoverStackNav.Screen
        name="CategoryRecipes"
        component={CategoryRecipesScreen}
        options={({ route }) => ({
          title: CATEGORY_LABELS[route.params.category],
        })}
      />
      <DiscoverStackNav.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Détail recette' }}
      />
    </DiscoverStackNav.Navigator>
  );
}

function MyRecipesStack() {
  const { theme } = useTheme();

  return (
    <MyRecipesStackNav.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <MyRecipesStackNav.Screen
        name="MyRecipesList"
        component={MyRecipesListScreen}
        options={{
          title: 'Mes recettes',
          headerRight: renderMyRecipesHeaderRight,
        }}
      />
      <MyRecipesStackNav.Screen
        name="RecipeForm"
        component={RecipeFormScreen}
        options={({ route }) => ({
          title: route.params?.recipeId
            ? 'Modifier la recette'
            : 'Nouvelle recette',
        })}
      />
      <MyRecipesStackNav.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ title: 'Détail recette' }}
      />
    </MyRecipesStackNav.Navigator>
  );
}

function JournalStack() {
  const { theme } = useTheme();

  return (
    <JournalStackNav.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.textPrimary,
        headerShadowVisible: false,
      }}>
      <JournalStackNav.Screen
        name="JournalList"
        component={JournalListScreen}
        options={{
          title: 'Carnet',
          headerRight: renderJournalHeaderRight,
        }}
      />
      <JournalStackNav.Screen
        name="JournalForm"
        component={JournalFormScreen}
        options={{ title: 'Nouvelle entrée' }}
      />
      <JournalStackNav.Screen
        name="JournalDetail"
        component={JournalDetailScreen}
        options={{ title: 'Détail entrée' }}
      />
    </JournalStackNav.Navigator>
  );
}

export function AppTabs() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBarBackground,
          borderTopColor: theme.colors.border,
        },
        tabBarIcon: ({ focused, color, size }) =>
          renderTabIcon({ routeName: route.name, focused, color, size }),
      })}>
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{ title: 'Découvrir' }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{ title: 'Mes recettes' }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingListScreen}
        options={{
          title: 'Courses',
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
          headerRight: renderProfileButton,
        }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{ title: 'Carnet' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
});
