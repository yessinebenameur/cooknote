import { useEffect, useState } from 'react';

import { useAuthStore } from './useAuthStore';
import { useFavoritesStore } from './useFavoritesStore';
import { useJournalStore } from './useJournalStore';
import { useRecipesStore } from './useRecipesStore';
import { useShoppingStore } from './useShoppingStore';

interface HydratablePersistApi {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
}

const persistedStoreApis: readonly HydratablePersistApi[] = [
  useAuthStore.persist,
  useRecipesStore.persist,
  useFavoritesStore.persist,
  useShoppingStore.persist,
  useJournalStore.persist,
];

function areAllStoresHydrated(): boolean {
  return persistedStoreApis.every(api => api.hasHydrated());
}

export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState<boolean>(areAllStoresHydrated);

  useEffect(() => {
    if (areAllStoresHydrated()) {
      setHydrated(true);
      return;
    }

    const unsubscribers = persistedStoreApis.map(api =>
      api.onFinishHydration(() => {
        if (areAllStoresHydrated()) {
          setHydrated(true);
        }
      }),
    );

    return () => {
      for (const unsubscribe of unsubscribers) {
        unsubscribe();
      }
    };
  }, []);

  return hydrated;
}
