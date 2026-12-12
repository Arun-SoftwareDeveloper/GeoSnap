export type LocationPermissionStatus =
  | 'undetermined'
  | 'granted_precise'
  | 'granted_approximate'
  | 'denied'
  | 'permanently_denied';

export interface LocationPermissionAdapter {
  check(): Promise<LocationPermissionStatus>;
  requestForegroundOnly(): Promise<LocationPermissionStatus>;
}

const defaultAdapter: LocationPermissionAdapter = {
  async check() {
    try {
      const { PermissionsAndroid, Platform } = await import('react-native');
      if (Platform.OS === 'android') {
        const fine = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (fine) return 'granted_precise';
        const coarse = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        );
        if (coarse) return 'granted_approximate';
      }
      return 'undetermined';
    } catch {
      return 'undetermined';
    }
  },
  async requestForegroundOnly() {
    try {
      const { PermissionsAndroid, Platform } = await import('react-native');
      if (Platform.OS === 'android') {
        // Strictly foreground permissions; never request ACCESS_BACKGROUND_LOCATION
        const results = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);
        const fine = results[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
        const coarse = results[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION];
        if (fine === PermissionsAndroid.RESULTS.GRANTED) return 'granted_precise';
        if (coarse === PermissionsAndroid.RESULTS.GRANTED) return 'granted_approximate';
        if (
          fine === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN &&
          coarse === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
        ) {
          return 'permanently_denied';
        }
        return 'denied';
      }
      return 'undetermined';
    } catch {
      return 'denied';
    }
  },
};

export class LocationPermissionService {
  private status: LocationPermissionStatus = 'undetermined';
  private adapter: LocationPermissionAdapter;
  private listeners = new Set<(status: LocationPermissionStatus) => void>();

  constructor(adapter: LocationPermissionAdapter = defaultAdapter) {
    this.adapter = adapter;
  }

  setAdapter(adapter: LocationPermissionAdapter): void {
    this.adapter = adapter;
  }

  getStatus(): LocationPermissionStatus {
    return this.status;
  }

  isGranted(): boolean {
    return this.status === 'granted_precise' || this.status === 'granted_approximate';
  }

  isApproximateOnly(): boolean {
    return this.status === 'granted_approximate';
  }

  requiresSettingsRecovery(): boolean {
    return this.status === 'permanently_denied';
  }

  async refreshStatus(): Promise<LocationPermissionStatus> {
    this.status = await this.adapter.check();
    this.notify();
    return this.status;
  }

  async requestForegroundPermission(): Promise<LocationPermissionStatus> {
    this.status = await this.adapter.requestForegroundOnly();
    this.notify();
    return this.status;
  }

  subscribe(listener: (status: LocationPermissionStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    for (const l of this.listeners) {
      l(this.status);
    }
  }
}

export const locationPermissionService = new LocationPermissionService();
