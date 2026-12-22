import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AsyncStatus, User } from '@/types';
import { hashPassword, verifyPassword } from '@/utils/crypto';
import { createMMKVJSONStorage } from './storage';

const AUTH_PERSIST_KEY = 'cooknote-auth';
const AUTH_DELAY_MS = 200;

interface AuthState {
  users: User[];
  currentUserId: string | null;
  status: AsyncStatus;
  error: string | null;
  hasHydrated: boolean;
}

interface AuthActions {
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  setHasHydrated: (value: boolean) => void;
}

export type AuthStore = AuthState & AuthActions;

type PersistedAuthState = Pick<AuthState, 'users' | 'currentUserId'>;

function wait(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function createUserId(): string {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: [],
      currentUserId: null,
      status: 'idle',
      error: null,
      hasHydrated: false,

      async register(
        name: string,
        email: string,
        password: string,
      ): Promise<boolean> {
        set({ status: 'loading', error: null });
        await wait(AUTH_DELAY_MS);

        const normalizedEmail = email.trim().toLowerCase();
        const trimmedName = name.trim();
        const existingUser = get().users.find(
          user => user.email.toLowerCase() === normalizedEmail,
        );

        if (existingUser) {
          set({
            status: 'error',
            error: 'Un compte existe déjà avec cette adresse email.',
          });
          return false;
        }

        const newUser: User = {
          id: createUserId(),
          name: trimmedName,
          email: normalizedEmail,
          passwordHash: hashPassword(password),
          createdAt: new Date().toISOString(),
        };

        set(state => ({
          users: [...state.users, newUser],
          currentUserId: newUser.id,
          status: 'success',
          error: null,
        }));
        return true;
      },

      async login(email: string, password: string): Promise<boolean> {
        set({ status: 'loading', error: null });
        await wait(AUTH_DELAY_MS);

        const normalizedEmail = email.trim().toLowerCase();
        const matchedUser = get().users.find(
          user => user.email.toLowerCase() === normalizedEmail,
        );

        if (!matchedUser || !verifyPassword(password, matchedUser.passwordHash)) {
          set({
            status: 'error',
            error: 'Identifiants incorrects',
          });
          return false;
        }

        set({
          currentUserId: matchedUser.id,
          status: 'success',
          error: null,
        });
        return true;
      },

      logout(): void {
        set({
          currentUserId: null,
          status: 'idle',
          error: null,
        });
      },

      clearError(): void {
        set({ error: null });
      },

      setHasHydrated(value: boolean): void {
        set({ hasHydrated: value });
      },
    }),
    {
      name: AUTH_PERSIST_KEY,
      storage: createMMKVJSONStorage<PersistedAuthState>(),
      partialize: (state): PersistedAuthState => ({
        users: state.users,
        currentUserId: state.currentUserId,
      }),
      onRehydrateStorage: () => state => {
        state?.setHasHydrated(true);
      },
    },
  ),
);

export function useCurrentUser(): User | null {
  return useAuthStore(state => {
    if (!state.currentUserId) {
      return null;
    }
    return state.users.find(user => user.id === state.currentUserId) ?? null;
  });
}
