import { getStorageAdapter, STORAGE_KEYS } from './StorageService';

export type OnboardingStep =
  | 'splash'
  | 'language'
  | 'appearance'
  | 'welcome'
  | 'tour'
  | 'dashboard';

export interface OnboardingState {
  currentStep: OnboardingStep;
  onboardingCompleted: boolean;
  tourCompleted: boolean;
  tourSkipped: boolean;
}

export class OnboardingStateManager {
  private state: OnboardingState = {
    currentStep: 'splash',
    onboardingCompleted: false,
    tourCompleted: false,
    tourSkipped: false,
  };
  private listeners = new Set<(state: OnboardingState) => void>();

  async hydrate(): Promise<OnboardingState> {
    const storage = getStorageAdapter();
    const [completed, tourCompleted, tourSkipped] = await Promise.all([
      storage.getItem(STORAGE_KEYS.ONBOARDING_COMPLETED),
      storage.getItem(STORAGE_KEYS.TOUR_COMPLETED),
      storage.getItem(STORAGE_KEYS.TOUR_SKIPPED),
    ]);

    const isDone = completed === 'true';
    this.state = {
      currentStep: isDone ? 'dashboard' : 'language',
      onboardingCompleted: isDone,
      tourCompleted: tourCompleted === 'true',
      tourSkipped: tourSkipped === 'true',
    };
    this.notify();
    return this.state;
  }

  getState(): OnboardingState {
    return this.state;
  }

  goToStep(step: OnboardingStep): void {
    this.state = { ...this.state, currentStep: step };
    this.notify();
  }

  async completeTour(): Promise<void> {
    const storage = getStorageAdapter();
    await Promise.all([
      storage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true'),
      storage.setItem(STORAGE_KEYS.TOUR_COMPLETED, 'true'),
    ]);
    this.state = {
      currentStep: 'dashboard',
      onboardingCompleted: true,
      tourCompleted: true,
      tourSkipped: false,
    };
    this.notify();
  }

  async skipTour(): Promise<void> {
    const storage = getStorageAdapter();
    await Promise.all([
      storage.setItem(STORAGE_KEYS.ONBOARDING_COMPLETED, 'true'),
      storage.setItem(STORAGE_KEYS.TOUR_SKIPPED, 'true'),
    ]);
    this.state = {
      ...this.state,
      currentStep: 'dashboard',
      onboardingCompleted: true,
      tourSkipped: true,
    };
    this.notify();
  }

  replayTour(): void {
    this.state = {
      ...this.state,
      currentStep: 'tour',
    };
    this.notify();
  }

  subscribe(listener: (state: OnboardingState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const l of this.listeners) {
      l(this.state);
    }
  }
}

export const onboardingStateManager = new OnboardingStateManager();
