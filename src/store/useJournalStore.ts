import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { JournalEntry } from '@/types';
import { createMMKVJSONStorage } from './storage';

const JOURNAL_PERSIST_KEY = 'cooknote-journal';

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
}

interface JournalActions {
  addEntry: (userId: string, entry: Omit<JournalEntry, 'id'>) => JournalEntry;
  deleteEntry: (userId: string, entryId: string) => void;
}

export type JournalStore = JournalState & JournalActions;

function createJournalEntryId(): string {
  return `journal-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useJournalStore = create<JournalStore>()(
  persist(
    set => ({
      entriesByUser: {},

      addEntry(userId: string, entry: Omit<JournalEntry, 'id'>): JournalEntry {
        const newEntry: JournalEntry = {
          ...entry,
          id: createJournalEntryId(),
        };

        set(state => {
          const current = state.entriesByUser[userId] ?? [];
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: [newEntry, ...current],
            },
          };
        });

        return newEntry;
      },

      deleteEntry(userId: string, entryId: string): void {
        set(state => {
          const current = state.entriesByUser[userId] ?? [];
          return {
            entriesByUser: {
              ...state.entriesByUser,
              [userId]: current.filter(entry => entry.id !== entryId),
            },
          };
        });
      },
    }),
    {
      name: JOURNAL_PERSIST_KEY,
      storage: createMMKVJSONStorage<JournalState>(),
      partialize: (state): JournalState => ({
        entriesByUser: state.entriesByUser,
      }),
    },
  ),
);

export function useJournalAverageRating(userId: string | null): number | null {
  return useJournalStore(state => {
    if (!userId) {
      return null;
    }

    const entries = state.entriesByUser[userId] ?? [];
    if (entries.length === 0) {
      return null;
    }

    let sum = 0;
    for (const entry of entries) {
      sum += entry.rating;
    }

    return Math.round((sum / entries.length) * 10) / 10;
  });
}
