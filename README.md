# CookNote — Recettes, liste de courses et carnet de cuisine

Application mobile **React Native CLI** 100 % locale (sans backend ni appel réseau) conçue pour les étudiants cuisinant avec un petit budget. L'utilisateur parcourt un catalogue de recettes intégré, crée ses propres recettes, génère sa liste de courses et tient un carnet photo de ses réalisations.

> **Module** : Cross Platform React Native · **Modalité** : Binôme · **Durée** : 3 semaines

---

## Choix techniques & justification

- **Type de projet** : **React Native CLI** (`0.89.1`) avec TypeScript strict (`strict: true`, `noUncheckedIndexedAccess: true`, alias `@/*` → `./src/*`, zéro `any`, zéro `@ts-ignore`).
  - *Justification* : contrôle complet sur la configuration native Android (`AndroidManifest.xml`, icônes adaptatives, bootsplash, modules Nitro/C++ pour MMKV et Quick Crypto, caméra VisionCamera).
- **Navigation** : **React Navigation** (`@react-navigation/native`, `native-stack`, `bottom-tabs`).
  - *Justification* : typage TypeScript natif bout-en-bout (`ParamList` par stack, `NavigatorScreenParams` pour les onglets imbriqués, modale dédiée `QRScannerModal`), séparation claire entre flux public (`AuthStack`) et privé (`MainTabs` + `Profile` + `QRScannerModal`).
- **Gestion d'état & persistance** : **Zustand** (5 stores typés, sélecteurs individuels + `useShallow`, middleware `persist`) + **MMKV** (`react-native-mmkv` v4, données isolées par `userId`).
- **Sécurité locale** : hachage SHA-256 salé avec `react-native-quick-crypto` (`timingSafeEqual`, aucun mot de passe en clair).
- **Thème** : Context API (`ThemeProvider` / `useTheme`, clair / sombre persisté dans MMKV).
- **Médias natifs** :
  - `react-native-vision-camera` (`4.7.3`) pour la prise de photo et le scan QR (`cooknote://recipe/{id}`) sur Android/iOS.
  - `react-native-image-picker` pour la sélection depuis la galerie.
  - `react-native-fs` pour copier les photos dans `DocumentDirectoryPath/cooknote_photos/`.
- **Bootsplash & icône** : `react-native-bootsplash` (masqué après réhydratation des 5 stores Zustand) et icône adaptative Android (`mipmap-anydpi-v26` + mipmaps `mdpi` → `xxxhdpi`).
- **Contrainte stricte** : aucun appel réseau (`fetch`, `axios` ou service distant interdits).

---

## Fonctionnalités implémentées

### Partie publique
- **Bootsplash natif** maintenu pendant la réhydratation MMKV des stores Zustand (`useStoresHydrated`).
- **Inscription locale** (`SignUpScreen`) : nom, email unique (insensible à la casse), mot de passe (≥ 8 caractères), confirmation, validation champ par champ au blur et à la soumission, affichage/masquage du mot de passe.
- **Connexion** (`LoginScreen`) : vérification locale via `verifyPassword`, message d'erreur générique (*« Identifiants incorrects »*), bouton afficher/masquer le mot de passe, redirection automatique si une session existe.

### Partie privée (4 onglets + Profil + Modale QR)
1. **Découvrir** (`DiscoverHome → CategoryRecipes → RecipeDetail`)
   - *Recette du jour* avec bouton *Autre recette* (`loadRandomRecipe()`).
   - Grille de catégories 2 colonnes (`FlatList numColumns={2}`).
   - Recherche debounced (`400 ms`) sur titre et ingrédients (insensible aux accents/ligatures) + filtres difficulté et durée max (`≤ 15 min`, `≤ 30 min`, `≤ 60 min`, `Toutes`).
   - États `loading`, `empty` et `error` + *Réessayer*.
   - Fiche détail avec sélecteur de portions (1 à 8) recalculant les quantités via `scaleQuantity`, bouton favori et ajout à la liste de courses.
2. **Mes recettes** (`MyRecipesList → RecipeForm → RecipeDetail`)
   - Segments *Favoris* et *Créées par moi*.
   - Formulaire création/modification dynamique (catégorie, difficulté, durée, portions, ingrédients, étapes, photo caméra/galerie persistée via `savePhotoPermanently`).
   - Suppression avec confirmation (`Alert.alert`).
3. **Courses** (`ShoppingListScreen`)
   - Liste groupée par recette (`SectionList`), compteur dérivé *« x / y articles achetés »* (`useShoppingStats` avec `useShallow`).
   - Cocher/décocher (texte barré), *Supprimer les cochés*, *Tout vider* (avec confirmation).
4. **Carnet** (`JournalList → JournalForm → JournalDetail` + `QRScannerModal`)
   - Enregistrement d'un plat : choix de recette (liste ou scan QR `cooknote://recipe/{id}`), photo caméra/galerie persistante, date, note 1–5 (`RatingStars`), commentaire.
   - Gestion du refus de permission caméra avec bouton *Ouvrir les réglages* (`Linking.openSettings()`), QR invalide et `RecipeNotFoundError`.
5. **Profil** (`ProfileScreen`)
   - Nom, email, interrupteur thème clair/sombre.
   - Statistiques : favoris, recettes créées, plats réalisés, note moyenne.
   - Interrupteur dev *Simuler des erreurs* (1 requête sur 3 échoue) et *Déconnexion*.

---

## Architecture du projet

```text
assets/
├── branding/
│   ├── cooknote-logo.svg
│   └── cooknote-logo.png
└── data/
    └── recipes.json          # Catalogue local (22 recettes, 5 catégories)

src/
├── components/
│   ├── atoms/                # AppText, AppButton, AppInput, AppBadge
│   ├── molecules/            # SearchBar, FilterChip, RecipeCard, RatingStars, StateViews
│   ├── organisms/            # PhotoPickerModal
│   └── templates/            # AppLayout
├── hooks/                    # useDebounce
├── navigation/               # RootNavigator, AuthStack, AppTabs, types.ts
├── repositories/             # recipeRepository.ts (seul accès au JSON, délai 300–800 ms)
├── screens/
│   ├── auth/                 # LoginScreen, SignUpScreen
│   ├── discover/             # DiscoverHomeScreen, CategoryRecipesScreen, RecipeDetailScreen
│   ├── myRecipes/            # MyRecipesListScreen, RecipeFormScreen
│   ├── shopping/             # ShoppingListScreen
│   ├── journal/              # JournalListScreen, JournalFormScreen, JournalDetailScreen, QRScannerModal
│   └── profile/              # ProfileScreen
├── store/                    # storage.ts, useHydration.ts, 5 stores Zustand persistés dans MMKV
├── theme/                    # tokens.ts, ThemeContext.tsx
├── types/                    # Types domaine (Recipe, User, ShoppingItem, JournalEntry…)
└── utils/                    # crypto.ts, guards.ts, media.ts, scaleQuantity.ts, validators.ts
```

---

## Workflow Git

- **`main`** : branche principale protégée (fusion via Pull Request uniquement).
- **`develop`** : branche d'intégration des fonctionnalités.
- **`feature/<nom>`** : une branche par tâche/fonctionnalité au format [Conventional Commits](https://www.conventionalcommits.org/).

Branches réalisées :
1. `feature/project-setup-theme-ui-kit`
2. `feature/types-catalog-repository-utils`
3. `feature/zustand-stores-mmkv`
4. `feature/navigation-auth-screens`
5. `feature/discover-myrecipes-shopping`
6. `feature/media-journal-profile-release`

---

## Installation et lancement (Android)

```bash
# Cloner le dépôt
git clone https://github.com/yessinebenameur/cooknote.git
cd cooknote

# Installer les dépendances
npm install

# Vérifier le typage TypeScript, le lint et les tests unitaires
npx tsc --noEmit
npm run lint
npm test -- --watchAll=false

# Lancer sur Android (émulateur ou appareil connecté)
npm run android

# Générer l'APK Android release
cd android && ./gradlew assembleRelease
```

---

## Captures d'écran

> À compléter après la capture finale sur émulateur/appareil Android :

| Connexion / Inscription | Découvrir | Détail recette |
| --- | --- | --- |
| `<!-- capture-auth.png -->` | `<!-- capture-discover.png -->` | `<!-- capture-detail.png -->` |

| Mes recettes | Liste de courses | Carnet & Profil |
| --- | --- | --- |
| `<!-- capture-myrecipes.png -->` | `<!-- capture-shopping.png -->` | `<!-- capture-journal.png -->` |

---

## Répartition des tâches (Binôme)

| Membre | Tâches principales |
| --- | --- |
| **Membre 1** | Setup RN CLI & TS strict, Thème & UI kit atomique, Navigation & Auth, Écrans Découvrir & Détail recette |
| **Membre 2** | Types & catalogue JSON, `recipeRepository` & utilitaires, Stores Zustand + MMKV & crypto, Mes recettes, Courses, Carnet, Caméra/QR & Profil |
