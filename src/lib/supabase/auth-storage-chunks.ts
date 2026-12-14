/**
 * O cofre nativo recusa valores acima de cerca de 2048 bytes.
 * A sessão do Supabase pode passar desse limite, então ela é fatiada.
 */

export const AUTH_STORAGE_CHUNK_SIZE = 1800;

export interface AuthKeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const CHUNK_COUNT_SUFFIX = '.count';

export function splitAuthValue(value: string, chunkSize = AUTH_STORAGE_CHUNK_SIZE): string[] {
  if (chunkSize < 1) {
    throw new Error('O tamanho do fragmento da sessão é inválido.');
  }

  if (value.length <= chunkSize) {
    return [value];
  }

  const chunks: string[] = [];
  for (let index = 0; index < value.length; index += chunkSize) {
    chunks.push(value.slice(index, index + chunkSize));
  }
  return chunks;
}

export function createMemoryAuthStore(): AuthKeyValueStore {
  const values = new Map<string, string>();

  return {
    async getItem(key) {
      return values.get(key) ?? null;
    },
    async setItem(key, value) {
      values.set(key, value);
    },
    async removeItem(key) {
      values.delete(key);
    },
  };
}

export function createChunkedAuthStorage(
  store: AuthKeyValueStore,
  chunkSize = AUTH_STORAGE_CHUNK_SIZE,
): AuthKeyValueStore {
  return {
    async getItem(key) {
      const count = await readChunkCount(store, key);
      if (count === null) {
        return store.getItem(key);
      }

      const parts: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const part = await store.getItem(chunkKey(key, index));
        if (part === null) {
          return null;
        }
        parts.push(part);
      }
      return parts.join('');
    },

    async setItem(key, value) {
      await this.removeItem(key);
      const chunks = splitAuthValue(value, chunkSize);

      if (chunks.length === 1) {
        await store.setItem(key, chunks[0] ?? '');
        return;
      }

      for (let index = 0; index < chunks.length; index += 1) {
        await store.setItem(chunkKey(key, index), chunks[index] ?? '');
      }
      await store.setItem(countKey(key), String(chunks.length));
    },

    async removeItem(key) {
      const count = await readChunkCount(store, key);
      if (count !== null) {
        for (let index = 0; index < count; index += 1) {
          await store.removeItem(chunkKey(key, index));
        }
        await store.removeItem(countKey(key));
      }
      await store.removeItem(key);
    },
  };
}

function chunkKey(key: string, index: number): string {
  return `${key}.${index}`;
}

function countKey(key: string): string {
  return `${key}${CHUNK_COUNT_SUFFIX}`;
}

async function readChunkCount(store: AuthKeyValueStore, key: string): Promise<number | null> {
  const raw = await store.getItem(countKey(key));
  if (!raw) {
    return null;
  }

  const count = Number(raw);
  if (!Number.isInteger(count) || count < 2) {
    return null;
  }
  return count;
}
