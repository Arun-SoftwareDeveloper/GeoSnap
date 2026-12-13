export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

class InMemoryStorage implements KeyValueStorage {
  private map = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.map.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.map.set(key, value);
  }

  async removeItem(key: string): Promise<void> {
    this.map.delete(key);
  }
}

class PersistentAsyncStorageAdapter implements KeyValueStorage {
  private fallback = new InMemoryStorage();

  private async getNativeStorage(): Promise<KeyValueStorage | null> {
    try {
      const mod = await import('@react-native-async-storage/async-storage');
      const asyncStorage = mod.default;
      if (asyncStorage && typeof asyncStorage.getItem === 'function') {
        return asyncStorage;
      }
      return null;
    } catch {
      return null;
    }
  }

  async getItem(key: string): Promise<string | null> {
    const native = await this.getNativeStorage();
    if (native) return native.getItem(key);
    return this.fallback.getItem(key);
  }

  async setItem(key: string, value: string): Promise<void> {
    const native = await this.getNativeStorage();
    if (native) {
      await native.setItem(key, value);
      return;
    }
    await this.fallback.setItem(key, value);
  }

  async removeItem(key: string): Promise<void> {
    const native = await this.getNativeStorage();
    if (native) {
      await native.removeItem(key);
      return;
    }
    await this.fallback.removeItem(key);
  }
}

export const STORAGE_KEYS = {
  LANGUAGE: 'geosnap.pref.language',
  THEME_MODE: 'geosnap.pref.themeMode',
  ONBOARDING_COMPLETED: 'geosnap.onboarding.completed',
  TOUR_COMPLETED: 'geosnap.onboarding.tourCompleted',
  TOUR_SKIPPED: 'geosnap.onboarding.tourSkipped',
  PRESERVE_ORIGINAL: 'geosnap.pref.preserveOriginal',
  STRIP_LOCATION_ON_EXPORT: 'geosnap.pref.stripLocationOnExport',
  COORDINATE_FORMAT: 'geosnap.pref.coordinateFormat',
  GALLERY_PHOTOS: 'geosnap.data.photos',
  PROJECTS: 'geosnap.data.projects',
} as const;

let activeStorage: KeyValueStorage = new PersistentAsyncStorageAdapter();

export function setStorageAdapter(adapter: KeyValueStorage): void {
  activeStorage = adapter;
}

export function getStorageAdapter(): KeyValueStorage {
  return activeStorage;
}
