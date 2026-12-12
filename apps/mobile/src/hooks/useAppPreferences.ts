import { useEffect, useState } from 'react';
import { Appearance, AppState, I18nManager } from 'react-native';
import type { LanguageCode, ThemePreference, ThemeTokens, TranslationKey } from '@geosnap/shared';
import { languagePreferenceManager } from '../services/LanguagePreferenceManager';
import { themePreferenceManager } from '../services/ThemePreferenceManager';
import { onboardingStateManager, type OnboardingState } from '../services/OnboardingStateManager';
import { permissionManager } from '../services/PermissionManager';
import { useGeoSnapStore } from '../store/useGeoSnapStore';

export function useHydrateApp(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const osScheme = Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
      const locale = Intl.DateTimeFormat().resolvedOptions().locale;
      await Promise.all([
        themePreferenceManager.hydrate(osScheme),
        languagePreferenceManager.hydrate(locale),
        onboardingStateManager.hydrate(),
        useGeoSnapStore.getState().hydratePreferences(),
      ]);
      if (mounted) setReady(true);
    }
    void init();

    const appearanceSub = Appearance.addChangeListener(({ colorScheme }) => {
      themePreferenceManager.handleOsAppearanceChange(colorScheme === 'light' ? 'light' : 'dark');
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void permissionManager.refreshAll();
      }
    });

    return () => {
      mounted = false;
      appearanceSub.remove();
      appStateSub.remove();
    };
  }, []);

  return ready;
}

export function useTheme(): {
  tokens: ThemeTokens;
  preference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => Promise<void>;
} {
  const [tokens, setTokens] = useState<ThemeTokens>(() => themePreferenceManager.getTokens());
  const [preference, setPreference] = useState<ThemePreference>(() =>
    themePreferenceManager.getPreference(),
  );

  useEffect(() => {
    return themePreferenceManager.subscribe((nextTokens, nextPref) => {
      setTokens(nextTokens);
      setPreference(nextPref);
    });
  }, []);

  return {
    tokens,
    preference,
    setThemePreference: (pref) => themePreferenceManager.setPreference(pref),
  };
}

export function useTranslation(): {
  language: LanguageCode;
  isRTL: boolean;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  setLanguage: (code: LanguageCode) => Promise<void>;
} {
  const [language, setLang] = useState<LanguageCode>(() => languagePreferenceManager.getLanguage());

  useEffect(() => {
    return languagePreferenceManager.subscribe((nextLang) => {
      setLang(nextLang);
      const rtl = languagePreferenceManager.isRTL();
      if (I18nManager.isRTL !== rtl) {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(rtl);
      }
    });
  }, []);

  return {
    language,
    isRTL: languagePreferenceManager.isRTL(),
    t: (key, params) => languagePreferenceManager.t(key, params),
    setLanguage: (code) => languagePreferenceManager.setLanguage(code),
  };
}

export function useOnboardingState(): OnboardingState {
  const [state, setState] = useState<OnboardingState>(() => onboardingStateManager.getState());
  useEffect(() => onboardingStateManager.subscribe(setState), []);
  return state;
}
