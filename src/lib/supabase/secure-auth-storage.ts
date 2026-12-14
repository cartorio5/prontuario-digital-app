import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import {
  createChunkedAuthStorage,
  createMemoryAuthStore,
  type AuthKeyValueStore,
} from '@/lib/supabase/auth-storage-chunks';

/**
 * No celular e no tablet a sessão fica no cofre do sistema.
 * No navegador de desenvolvimento o SecureStore não existe; a sessão
 * usa o armazenamento local do browser e, na renderização sem janela,
 * uma memória descartável.
 */
export function createAuthStorage(): AuthKeyValueStore {
  if (Platform.OS === 'web') {
    return createWebAuthStorage();
  }

  return createChunkedAuthStorage(createSecureStoreAdapter());
}

function createSecureStoreAdapter(): AuthKeyValueStore {
  return {
    getItem(key) {
      return SecureStore.getItemAsync(key);
    },
    async setItem(key, value) {
      await SecureStore.setItemAsync(key, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    },
    async removeItem(key) {
      try {
        await SecureStore.deleteItemAsync(key);
      } catch {
        // A chave já estava ausente.
      }
    },
  };
}

function createWebAuthStorage(): AuthKeyValueStore {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createMemoryAuthStore();
  }

  return {
    async getItem(key) {
      return window.localStorage.getItem(key);
    },
    async setItem(key, value) {
      window.localStorage.setItem(key, value);
    },
    async removeItem(key) {
      window.localStorage.removeItem(key);
    },
  };
}
