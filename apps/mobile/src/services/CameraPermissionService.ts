export type CameraPermissionStatus =
  | 'undetermined'
  | 'granted'
  | 'denied'
  | 'permanently_denied';

export interface CameraPermissionAdapter {
  check(): Promise<CameraPermissionStatus>;
  request(): Promise<CameraPermissionStatus>;
}

const defaultAdapter: CameraPermissionAdapter = {
  async check() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Camera } = require('react-native-vision-camera') as typeof import('react-native-vision-camera');
      const s = Camera.getCameraPermissionStatus();
      if (s === 'granted') return 'granted';
      if (s === 'denied') return 'permanently_denied';
      if (s === 'restricted') return 'permanently_denied';
      return 'undetermined';
    } catch {
      return 'undetermined';
    }
  },
  async request() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Camera } = require('react-native-vision-camera') as typeof import('react-native-vision-camera');
      const s = await Camera.requestCameraPermission();
      return s === 'granted' ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  },
};

export class CameraPermissionService {
  private status: CameraPermissionStatus = 'undetermined';
  private adapter: CameraPermissionAdapter;
  private hasShownPrePrompt = false;
  private listeners = new Set<(status: CameraPermissionStatus) => void>();

  constructor(adapter: CameraPermissionAdapter = defaultAdapter) {
    this.adapter = adapter;
  }

  setAdapter(adapter: CameraPermissionAdapter): void {
    this.adapter = adapter;
  }

  getStatus(): CameraPermissionStatus {
    return this.status;
  }

  canRequestAgain(): boolean {
    return this.status === 'undetermined' || this.status === 'denied';
  }

  requiresSettingsRecovery(): boolean {
    return this.status === 'permanently_denied';
  }

  shouldShowPrePrompt(): boolean {
    return !this.hasShownPrePrompt && this.status !== 'granted';
  }

  markPrePromptShown(): void {
    this.hasShownPrePrompt = true;
  }

  async refreshStatus(): Promise<CameraPermissionStatus> {
    this.status = await this.adapter.check();
    this.notify();
    return this.status;
  }

  async requestPermission(): Promise<CameraPermissionStatus> {
    this.hasShownPrePrompt = true;
    const result = await this.adapter.request();
    this.status = result;
    this.notify();
    return result;
  }

  subscribe(listener: (status: CameraPermissionStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const l of this.listeners) {
      l(this.status);
    }
  }
}

export const cameraPermissionService = new CameraPermissionService();
