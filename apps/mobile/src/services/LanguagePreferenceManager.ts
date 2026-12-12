import {
  DEFAULT_LANGUAGE,
  isRTLLanguage,
  isSupportedLanguage,
  suggestLanguageForDeviceLocale,
  translate,
  type LanguageCode,
  type TranslationKey,
} from '@geosnap/shared';
import { getStorageAdapter, STORAGE_KEYS } from './StorageService';

export class LanguagePreferenceManager {
  private currentLanguage: LanguageCode = DEFAULT_LANGUAGE;
  private suggestedLanguage: LanguageCode = DEFAULT_LANGUAGE;
  private listeners = new Set<(lang: LanguageCode) => void>();

  async hydrate(deviceLocale?: string | null): Promise<LanguageCode> {
    this.suggestedLanguage = suggestLanguageForDeviceLocale(deviceLocale);
    const saved = await getStorageAdapter().getItem(STORAGE_KEYS.LANGUAGE);
    if (isSupportedLanguage(saved)) {
      this.currentLanguage = saved;
    } else {
      this.currentLanguage = this.suggestedLanguage;
    }
    this.notify();
    return this.currentLanguage;
  }

  getLanguage(): LanguageCode {
    return this.currentLanguage;
  }

  getSuggestedLanguage(): LanguageCode {
    return this.suggestedLanguage;
  }

  isRTL(): boolean {
    return isRTLLanguage(this.currentLanguage);
  }

  async setLanguage(code: LanguageCode): Promise<void> {
    if (!isSupportedLanguage(code)) {
      this.currentLanguage = DEFAULT_LANGUAGE;
    } else {
      this.currentLanguage = code;
    }
    await getStorageAdapter().setItem(STORAGE_KEYS.LANGUAGE, this.currentLanguage);
    this.notify();
  }

  t(key: TranslationKey, params?: Record<string, string | number>): string {
    return translate(this.currentLanguage, key, params);
  }

  subscribe(listener: (lang: LanguageCode) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const l of this.listeners) {
      l(this.currentLanguage);
    }
  }
}

export const languagePreferenceManager = new LanguagePreferenceManager();
