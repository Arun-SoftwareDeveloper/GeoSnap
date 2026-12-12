import {
  getThemeTokens,
  type ResolvedThemeScheme,
  type ThemePreference,
  type ThemeTokens,
} from '@geosnap/shared';
import { getStorageAdapter, STORAGE_KEYS } from './StorageService';

export type OsAppearanceProvider = () => ResolvedThemeScheme;

export class ThemePreferenceManager {
  private preference: ThemePreference = 'system';
  private osScheme: ResolvedThemeScheme = 'dark';
  private listeners = new Set<(tokens: ThemeTokens, pref: ThemePreference) => void>();

  async hydrate(initialOsScheme: ResolvedThemeScheme = 'dark'): Promise<ThemeTokens> {
    this.osScheme = initialOsScheme;
    const saved = await getStorageAdapter().getItem(STORAGE_KEYS.THEME_MODE);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      this.preference = saved;
    } else {
      this.preference = 'system';
    }
    const tokens = this.getTokens();
    this.notify();
    return tokens;
  }

  getPreference(): ThemePreference {
    return this.preference;
  }

  getResolvedScheme(): ResolvedThemeScheme {
    return this.preference === 'system' ? this.osScheme : this.preference;
  }

  getTokens(): ThemeTokens {
    return getThemeTokens(this.getResolvedScheme());
  }

  async setPreference(pref: ThemePreference): Promise<void> {
    this.preference = pref;
    await getStorageAdapter().setItem(STORAGE_KEYS.THEME_MODE, pref);
    this.notify();
  }

  async restoreSystemDefault(): Promise<void> {
    await this.setPreference('system');
  }

  handleOsAppearanceChange(newScheme: ResolvedThemeScheme): void {
    this.osScheme = newScheme;
    if (this.preference === 'system') {
      this.notify();
    }
  }

  subscribe(listener: (tokens: ThemeTokens, pref: ThemePreference) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    const tokens = this.getTokens();
    for (const l of this.listeners) {
      l(tokens, this.preference);
    }
  }
}

export const themePreferenceManager = new ThemePreferenceManager();
