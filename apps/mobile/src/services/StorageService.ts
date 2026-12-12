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

export const STORAGE_KEYS = {
  LANGUAGE: 'geosnap.pref.language',
  THEME_MODE: 'geosnap.pref.themeMode',
  ONBOARDING_COMPLETED: 'geosnap.onboarding.completed',
  TOUR_COMPLETED: 'geosnap.onboarding.tourCompleted',
  TOUR_SKIPPED: 'geosnap.onboarding.tourSkipped',
  PRESERVE_ORIGINAL: 'geosnap.pref.preserveOriginal',
  STRIP_LOCATION_ON_EXPORT: 'geosnap.pref.stripLocationOnExport',
  COORDINATE_FORMAT: 'geosnap.pref.coordinateFormat',
} as const;

let activeStorage: KeyValueStorage = new InMemoryStorage();

export function setStorageAdapter(adapter: KeyValueStorage): void {
  activeStorage = adapter;
}

export function getStorageAdapter(): KeyValueStorage {
  return activeStorage;
}
