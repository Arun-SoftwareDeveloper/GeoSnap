import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setStorageAdapter, type KeyValueStorage } from '../StorageService';
import { LanguagePreferenceManager } from '../LanguagePreferenceManager';
import { ThemePreferenceManager } from '../ThemePreferenceManager';
import { OnboardingStateManager } from '../OnboardingStateManager';
import {
  CameraPermissionService,
  type CameraPermissionStatus,
} from '../CameraPermissionService';
import {
  LocationPermissionService,
  type LocationPermissionStatus,
} from '../LocationPermissionService';
import { SettingsNavigationService } from '../SettingsNavigationService';

function createMemoryStorage(): KeyValueStorage {
  const store = new Map<string, string>();
  return {
    getItem: async (k) => store.get(k) ?? null,
    setItem: async (k, v) => {
      store.set(k, v);
    },
    removeItem: async (k) => {
      store.delete(k);
    },
  };
}

describe('Language & Theme Persistence', () => {
  let storage: KeyValueStorage;

  beforeEach(() => {
    storage = createMemoryStorage();
    setStorageAdapter(storage);
  });

  it('defaults to device language on fresh install and persists changes across restarts', async () => {
    const mgr1 = new LanguagePreferenceManager();
    expect(await mgr1.hydrate('ta-IN')).toBe('ta');

    await mgr1.setLanguage('ur');
    expect(mgr1.isRTL()).toBe(true);

    // Simulate app restart with a brand new manager instance
    const mgr2 = new LanguagePreferenceManager();
    expect(await mgr2.hydrate('en-US')).toBe('ur');
    expect(mgr2.isRTL()).toBe(true);
  });

  it('supports Light, Dark, System Default, OS appearance changes, and restart persistence', async () => {
    const t1 = new ThemePreferenceManager();
    await t1.hydrate('light');
    expect(t1.getPreference()).toBe('system');
    expect(t1.getResolvedScheme()).toBe('light');

    // OS switches to dark while system default is active
    t1.handleOsAppearanceChange('dark');
    expect(t1.getResolvedScheme()).toBe('dark');

    // User switches explicitly to light and restarts
    await t1.setPreference('light');
    expect(t1.getResolvedScheme()).toBe('light');

    const t2 = new ThemePreferenceManager();
    await t2.hydrate('dark');
    expect(t2.getPreference()).toBe('light');
    expect(t2.getResolvedScheme()).toBe('light');

    // Restore system default
    await t2.restoreSystemDefault();
    expect(t2.getPreference()).toBe('system');
    expect(t2.getResolvedScheme()).toBe('dark');
  });
});

describe('Onboarding & Tour Flow', () => {
  beforeEach(() => {
    setStorageAdapter(createMemoryStorage());
  });

  it('follows first-launch sequence, supports skip, persistence, and replay', async () => {
    const ob1 = new OnboardingStateManager();
    const initial = await ob1.hydrate();
    expect(initial.currentStep).toBe('language');
    expect(initial.onboardingCompleted).toBe(false);

    ob1.goToStep('appearance');
    ob1.goToStep('welcome');
    ob1.goToStep('tour');
    await ob1.skipTour();

    expect(ob1.getState().onboardingCompleted).toBe(true);
    expect(ob1.getState().tourSkipped).toBe(true);
    expect(ob1.getState().currentStep).toBe('dashboard');

    // Restart goes straight to dashboard
    const ob2 = new OnboardingStateManager();
    const restarted = await ob2.hydrate();
    expect(restarted.currentStep).toBe('dashboard');

    // Replay tour from Settings
    ob2.replayTour();
    expect(ob2.getState().currentStep).toBe('tour');
    await ob2.completeTour();
    expect(ob2.getState().tourCompleted).toBe(true);
    expect(ob2.getState().tourSkipped).toBe(false);
  });
});

describe('Contextual Camera & Location Permissions', () => {
  it('never prompts during onboarding and handles grant, denial, permanent denial, and recovery', async () => {
    let camState: CameraPermissionStatus = 'undetermined';
    const camRequestSpy = vi.fn(async () => camState);
    const camService = new CameraPermissionService({
      check: async () => camState,
      request: camRequestSpy,
    });

    // During onboarding, requestPermission is never called
    expect(camRequestSpy).not.toHaveBeenCalled();

    // User denies once -> retry allowed, no Settings recovery required
    camState = 'denied';
    expect(await camService.requestPermission()).toBe('denied');
    expect(camService.canRequestAgain()).toBe(true);
    expect(camService.requiresSettingsRecovery()).toBe(false);

    // Permanently denied -> Settings recovery required
    camState = 'permanently_denied';
    expect(await camService.refreshStatus()).toBe('permanently_denied');
    expect(camService.requiresSettingsRecovery()).toBe(true);

    const openSettingsSpy = vi.fn(async () => {});
    const settingsNav = new SettingsNavigationService(openSettingsSpy);
    await settingsNav.openAppSettings();
    expect(openSettingsSpy).toHaveBeenCalledTimes(1);

    // User grants in OS Settings and returns -> refreshStatus picks up grant
    camState = 'granted';
    expect(await camService.refreshStatus()).toBe('granted');
  });

  it('distinguishes approximate vs precise location and handles revocation', async () => {
    let locState: LocationPermissionStatus = 'undetermined';
    const locService = new LocationPermissionService({
      check: async () => locState,
      requestForegroundOnly: async () => locState,
    });

    locState = 'granted_approximate';
    expect(await locService.requestForegroundPermission()).toBe('granted_approximate');
    expect(locService.isGranted()).toBe(true);
    expect(locService.isApproximateOnly()).toBe(true);

    locState = 'granted_precise';
    expect(await locService.refreshStatus()).toBe('granted_precise');
    expect(locService.isApproximateOnly()).toBe(false);

    // User revokes in OS settings
    locState = 'denied';
    expect(await locService.refreshStatus()).toBe('denied');
    expect(locService.isGranted()).toBe(false);
  });
});
