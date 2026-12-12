export type LanguageCode =
  | 'en-IN'
  | 'hi'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'or'
  | 'ur'
  | 'as';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  isRTL: boolean;
  regionLabel: string;
}

export const DEFAULT_LANGUAGE: LanguageCode = 'en-IN';

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'en-IN', nativeName: 'English (India)', englishName: 'English (India)', isRTL: false, regionLabel: 'India' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', isRTL: false, regionLabel: 'India' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', isRTL: false, regionLabel: 'Tamil Nadu' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', isRTL: false, regionLabel: 'Andhra Pradesh & Telangana' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', isRTL: false, regionLabel: 'Karnataka' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', isRTL: false, regionLabel: 'Kerala' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', isRTL: false, regionLabel: 'West Bengal' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', isRTL: false, regionLabel: 'Maharashtra' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', isRTL: false, regionLabel: 'Gujarat' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', isRTL: false, regionLabel: 'Punjab' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', isRTL: false, regionLabel: 'Odisha' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', isRTL: true, regionLabel: 'India (RTL)' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', isRTL: false, regionLabel: 'Assam' },
] as const;

export function isSupportedLanguage(code: string | null | undefined): code is LanguageCode {
  if (!code) return false;
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0]!;
}

export function isRTLLanguage(code: LanguageCode): boolean {
  return getLanguageOption(code).isRTL;
}

/**
 * Suggests a supported language based strictly on the device's OS locale string
 * (never from GPS coordinates or IP address). Falls back to English (India).
 */
export function suggestLanguageForDeviceLocale(deviceLocale: string | null | undefined): LanguageCode {
  if (!deviceLocale || typeof deviceLocale !== 'string') {
    return DEFAULT_LANGUAGE;
  }
  const normalized = deviceLocale.trim().replace('_', '-');
  if (isSupportedLanguage(normalized)) {
    return normalized;
  }
  const base = normalized.split('-')[0]?.toLowerCase();
  if (!base) return DEFAULT_LANGUAGE;
  if (base === 'en') return 'en-IN';
  const match = SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase() === base);
  return match ? match.code : DEFAULT_LANGUAGE;
}

export function filterLanguages(query: string): LanguageOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...SUPPORTED_LANGUAGES];
  return SUPPORTED_LANGUAGES.filter(
    (l) =>
      l.nativeName.toLowerCase().includes(q) ||
      l.englishName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q) ||
      l.regionLabel.toLowerCase().includes(q),
  );
}
