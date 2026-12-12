import { describe, it, expect } from 'vitest';
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  filterLanguages,
  getThemeTokens,
  isRTLLanguage,
  suggestLanguageForDeviceLocale,
  translate,
} from '../index';

describe('Indian Language Localization (i18n)', () => {
  it('supports all 13 prioritized Indian languages with native scripts', () => {
    expect(SUPPORTED_LANGUAGES.length).toBe(13);
    const codes = SUPPORTED_LANGUAGES.map((l) => l.code);
    expect(codes).toEqual([
      'en-IN',
      'hi',
      'ta',
      'te',
      'kn',
      'ml',
      'bn',
      'mr',
      'gu',
      'pa',
      'or',
      'ur',
      'as',
    ]);
  });

  it('suggests supported device locales and falls back to en-IN for unsupported locales', () => {
    expect(suggestLanguageForDeviceLocale('hi-IN')).toBe('hi');
    expect(suggestLanguageForDeviceLocale('ta_IN')).toBe('ta');
    expect(suggestLanguageForDeviceLocale('ur-PK')).toBe('ur');
    expect(suggestLanguageForDeviceLocale('en-US')).toBe('en-IN');
    expect(suggestLanguageForDeviceLocale('fr-FR')).toBe(DEFAULT_LANGUAGE);
    expect(suggestLanguageForDeviceLocale(null)).toBe(DEFAULT_LANGUAGE);
  });

  it('enables RTL strictly for Urdu and LTR for other languages', () => {
    expect(isRTLLanguage('ur')).toBe(true);
    expect(isRTLLanguage('hi')).toBe(false);
    expect(isRTLLanguage('ta')).toBe(false);
    expect(isRTLLanguage('en-IN')).toBe(false);
  });

  it('translates keys, interpolates params, and falls back to en-IN when key is missing', () => {
    expect(translate('hi', 'nav.camera')).toBe('कैमरा');
    expect(translate('ur', 'nav.settings')).toBe('سیٹنگز');
    expect(translate('hi', 'gallery.title', { count: 12 })).toBe('स्थानीय गैलरी (12)');
    // Fallback to English (India) for secondary keys not overridden in a regional dict
    expect(translate('as', 'permission.location.precisionNote')).toContain('Precise location');
  });

  it('filters languages by native script or English name', () => {
    expect(filterLanguages('தமிழ்').map((l) => l.code)).toEqual(['ta']);
    expect(filterLanguages('marathi').map((l) => l.code)).toEqual(['mr']);
    expect(filterLanguages('xyz-none')).toEqual([]);
  });
});

describe('Theme Design Tokens', () => {
  it('provides distinct, complete Light and Dark token sets', () => {
    const light = getThemeTokens('light');
    const dark = getThemeTokens('dark');

    expect(light.scheme).toBe('light');
    expect(dark.scheme).toBe('dark');
    expect(light.bgCanvas).not.toBe(dark.bgCanvas);
    expect(light.textPrimary).not.toBe(light.bgCanvas);
    expect(dark.textPrimary).not.toBe(dark.bgCanvas);
    expect(light.statusFresh).toBeTruthy();
    expect(dark.statusUnavailable).toBeTruthy();
  });
});
