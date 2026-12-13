import { DEFAULT_LANGUAGE, isRTLLanguage, type LanguageCode } from './languages';
import { EN_IN_TRANSLATIONS, type TranslationKey } from './en-IN';
import { INDIAN_TRANSLATIONS } from './indian-languages';

export function translate(
  language: LanguageCode,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const dict = language === 'en-IN' ? EN_IN_TRANSLATIONS : INDIAN_TRANSLATIONS[language];
  let template: string =
    (dict && dict[key]) || EN_IN_TRANSLATIONS[key] || key;

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      template = template.replace(
        new RegExp(`\\{\\{${paramKey}\\}\\}`, 'g'),
        String(paramValue),
      );
    }
  }
  return template;
}

export function getMissingTranslationKeys(language: LanguageCode): TranslationKey[] {
  if (language === 'en-IN') return [];
  const dict = INDIAN_TRANSLATIONS[language];
  const allKeys = Object.keys(EN_IN_TRANSLATIONS) as TranslationKey[];
  return allKeys.filter((k) => !dict || !dict[k]);
}

export { isRTLLanguage };
