import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { joinSecureValue, secureChunkKey, splitSecureValue } from '@/services/secureChunks';

type StorageAdapter = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

const webMemory = new Map<string, string>();

function webStorage(): StorageAdapter {
  const storage = typeof localStorage === 'undefined' ? null : localStorage;
  return {
    getItem: async (key) => (storage ? storage.getItem(key) : webMemory.get(key) ?? null),
    setItem: async (key, value) => {
      if (storage) {
        storage.setItem(key, value);
      } else {
        webMemory.set(key, value);
      }
    },
    removeItem: async (key) => {
      if (storage) {
        storage.removeItem(key);
      } else {
        webMemory.delete(key);
      }
    },
  };
}

async function readChunkCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(secureChunkKey(key, 'count'));
  const count = Number(raw);
  return Number.isInteger(count) && count > 0 ? count : 0;
}

/**
 * Session storage for native builds.
 * The value stays in SecureStore, split so a Supabase session can exceed one item.
 * Web uses local storage because SecureStore is not available there.
 */
export function createSessionStorage(): StorageAdapter {
  if (Platform.OS === 'web') {
    return webStorage();
  }

  return {
    getItem: async (key) => {
      const count = await readChunkCount(key);
      if (count === 0) {
        return SecureStore.getItemAsync(key);
      }
      const chunks: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const chunk = await SecureStore.getItemAsync(secureChunkKey(key, index));
        if (chunk == null) {
          return null;
        }
        chunks.push(chunk);
      }
      return joinSecureValue(chunks);
    },
    setItem: async (key, value) => {
      const chunks = splitSecureValue(value);
      const previous = await readChunkCount(key);
      await SecureStore.setItemAsync(secureChunkKey(key, 'count'), String(chunks.length));
      await Promise.all(chunks.map((chunk, index) => SecureStore.setItemAsync(secureChunkKey(key, index), chunk)));
      if (previous > chunks.length) {
        await Promise.all(
          Array.from({ length: previous - chunks.length }, (_, offset) =>
            SecureStore.deleteItemAsync(secureChunkKey(key, chunks.length + offset)),
          ),
        );
      }
      await SecureStore.deleteItemAsync(key).catch(() => undefined);
    },
    removeItem: async (key) => {
      const count = await readChunkCount(key);
      await Promise.all([
        SecureStore.deleteItemAsync(secureChunkKey(key, 'count')).catch(() => undefined),
        SecureStore.deleteItemAsync(key).catch(() => undefined),
        ...Array.from({ length: count }, (_, index) =>
          SecureStore.deleteItemAsync(secureChunkKey(key, index)).catch(() => undefined),
        ),
      ]);
    },
  };
}
