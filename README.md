# CookNote — Recettes, liste de courses et carnet de cuisine

Application mobile **React Native** 100 % locale (sans backend ni appel réseau) conçue pour les étudiants cuisinant avec un petit budget. L'utilisateur parcourt un catalogue de recettes intégré, crée ses propres recettes, génère sa liste de courses et tient un carnet photo de ses réalisations.

> **Module** : Cross Platform React Native · **Modalité** : Binôme · **Durée** : 3 semaines

---

## Stack technique

- **Framework** : React Native (React Native CLI ou Expo + development build)
- **Langage** : TypeScript strict (`strict`, `noUncheckedIndexedAccess`, aucun `any`)
- **Gestion d'état & persistance** : Zustand (stores typés, actions asynchrones, sélecteurs + `useShallow`, middleware `persist`) + **MMKV** (données séparées par utilisateur)
- **Navigation** : React Navigation ou Expo Router (Stack + onglets imbriqués, modale de scan QR, paramètres typés, flux public / privé)
- **Thème** : Context API (`ThemeContext`, clair / sombre persisté dans MMKV)
- **Fonctionnalités natives** :
  - `react-native-vision-camera` (prise de photo + scan QR `cooknote://recipe/{id}`)
  - Sélecteur d'images depuis la galerie (photos copiées dans le dossier documents de l'application)
  - Icône personnalisée (iOS + Android adaptative) et Bootsplash natif (masqué après réhydratation MMKV)
  - Hachage des mots de passe (`react-native-quick-crypto` en CLI ou `expo-crypto` en Expo)
- **Contrainte stricte** : aucun appel réseau (`fetch`, `axios` ou service distant interdits).

---

## Fonctionnalités principales

### Partie publique
- **Bootsplash natif** pendant la réhydratation des stores Zustand depuis MMKV.
- **Inscription locale** : nom, email unique, mot de passe (≥ 8 caractères) et confirmation, validation champ par champ, stockage du hash uniquement.
- **Connexion** : vérification locale, message d'erreur générique (*« identifiants incorrects »*), bouton afficher/masquer le mot de passe, redirection automatique si une session existe.

### Partie privée (4 onglets + Profil)
1. **Découvrir** (`Découvrir → Catégorie → Détail recette`)
   - *Recette du jour* (`getRandom()`) avec tirage aléatoire.
   - Grille des catégories (`FlatList` 2 colonnes).
   - Recherche avec debounce (≈ 400 ms) sur le titre et les ingrédients + filtres par difficulté et durée maximale.
   - Fiche détail avec sélecteur du nombre de personnes (1 à 8) recalculant les quantités, bouton favori et ajout à la liste de courses.
2. **Mes recettes** (`Liste → Formulaire → Détail`)
   - Segments *Favoris* et *Créées par moi*.
   - Formulaire dynamique de création/modification (ingrédients, étapes, photo caméra/galerie, validation).
   - Suppression d'une recette personnelle avec confirmation (`Alert`).
3. **Courses**
   - Liste de courses regroupée par recette (`SectionList`).
   - Cocher/décocher, supprimer les articles cochés, tout vider.
   - Compteur dérivé *« x / y articles achetés »* via sélecteur Zustand.
4. **Carnet** (`Carnet → Nouvelle entrée → Détail entrée`)
   - Enregistrement d'un plat réalisé : photo (VisionCamera ou galerie), date, note de 1 à 5, commentaire.
   - Choix de la recette dans une liste ou par scan QR (`cooknote://recipe/{id}`) avec gestion des identifiants inconnus et du refus de permission caméra.
5. **Profil** (accessible depuis le header)
   - Nom, thème clair/sombre, statistiques (favoris, recettes créées, plats réalisés, note moyenne).
   - Mode développement *« Simuler des erreurs »* (fait échouer 1 requête sur 3 pour tester les états d'erreur et le bouton *Réessayer*).
   - Déconnexion.

---

## Architecture du projet

```text
assets/
└── data/
    └── recipes.json          # Catalogue local (≥ 20 recettes, 5 catégories)

src/
├── components/
│   ├── atoms/                # ≥ 4 atomes (Button, Text, Input, Badge…)
│   ├── molecules/            # ≥ 3 molécules (SearchBar, RecipeCard, RatingStars…)
│   ├── organisms/            # ≥ 2 organismes (Header, RecipeList…)
│   └── templates/            # AppLayout (zone sûre, header, clavier, scroll)
├── screens/                  # Écrans (aucun accès direct au JSON ni à MMKV)
├── navigation/               # RootNavigator, AuthStack, AppTabs, types.ts (ou app/ si Expo Router)
├── repositories/
│   └── recipeRepository.ts   # Seul point d'accès au catalogue (Promises, délai 300–800 ms, RecipeNotFoundError)
├── store/
│   ├── storage.ts            # Adaptateur MMKV pour Zustand persist
│   ├── useAuthStore.ts
│   ├── useRecipesStore.ts
│   ├── useFavoritesStore.ts
│   ├── useShoppingStore.ts
│   └── useJournalStore.ts
├── hooks/
├── theme/
├── types/                    # Recipe, Ingredient, Category, Difficulty, User, ShoppingItem, JournalEntry
└── utils/                    # scaleQuantity.ts, validators.ts, guards.ts (isRecipe)
```

---

## Workflow Git

- **`main`** : branche principale protégée (fusion uniquement via Pull Request, pas de force push, pas de suppression).
- **`develop`** : branche d'intégration des fonctionnalités.
- **`feature/<nom>`** : une branche par fonctionnalité (ex. `feature/shopping-list`), fusionnée via Pull Request.
- **Commits** : atomiques et réguliers au format [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`).
- **Interdit** : réécriture d'historique sur `main` (`git push --force`, squash global).

---

## Jalons (3 semaines)

| Semaine | Objectifs |
| --- | --- |
| **S1** | Initialisation projet, TypeScript strict, architecture `src/`, thème, atomes/molécules, navigation complète, inscription/connexion locales persistées |
| **S2** | Catalogue JSON + `recipeRepository`, onglet Découvrir / recherche / détail, favoris, recettes personnelles (formulaire), liste de courses |
| **S3** | Carnet (caméra, galerie, scan QR), icône, bootsplash, statistiques, finitions, README complet, APK Android |

---

## Installation et lancement

```bash
# Cloner le dépôt
git clone <url-du-depot>
cd cooknote

# Installer les dépendances
npm install

# Lancer sur Android
npm run android
```

---

## Répartition des tâches & captures d'écran

> À compléter au fil des 3 semaines avec le choix final de type de projet (CLI / Expo), la justification du choix de navigation, les captures d'écran de l'application et la répartition des tâches du binôme.
