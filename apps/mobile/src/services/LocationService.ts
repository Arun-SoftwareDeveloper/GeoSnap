import { NativeEventEmitter, NativeModules, type EmitterSubscription } from 'react-native';
import {
  detectUnexpectedLocationJump,
  evaluateLocationIntegrity,
  isValidWgs84Coordinate,
  type GpsFix,
  type LocationIntegrityResult,
} from '@geosnap/shared';
import { locationPermissionService } from './LocationPermissionService';

export interface LocationSnapshot {
  fix: GpsFix | null;
  integrity: LocationIntegrityResult;
  unexpectedJumpDetected: boolean;
}

export class LocationService {
  private isRunning = false;
  private subscription: EmitterSubscription | null = null;
  private latestFix: GpsFix | null = null;
  private listeners = new Set<(snapshot: LocationSnapshot) => void>();

  async startActiveUpdates(intervalMs = 2000): Promise<boolean> {
    if (!locationPermissionService.isGranted()) {
      return false;
    }
    if (this.isRunning) {
      return true;
    }

    const native = NativeModules.GeoSnapLocation as
      | { startUpdates: (ms: number) => Promise<boolean>; stopUpdates: () => Promise<boolean> }
      | undefined;

    if (!native) {
      return false;
    }

    const emitter = new NativeEventEmitter(NativeModules.GeoSnapLocation);
    this.subscription = emitter.addListener('GeoSnapLocationUpdate', (raw: Partial<GpsFix>) => {
      this.handleIncomingFix(raw);
    });
    this.isRunning = true;
    return native.startUpdates(intervalMs);
  }

  async stopUpdates(): Promise<void> {
    this.subscription?.remove();
    this.subscription = null;
    this.isRunning = false;
    const native = NativeModules.GeoSnapLocation as
      | { stopUpdates?: () => Promise<boolean> }
      | undefined;
    await native?.stopUpdates?.();
  }

  handleIncomingFix(raw: Partial<GpsFix>): LocationSnapshot {
    if (
      typeof raw.latitude !== 'number' ||
      typeof raw.longitude !== 'number' ||
      !isValidWgs84Coordinate(raw.latitude, raw.longitude)
    ) {
      const snapshot: LocationSnapshot = {
        fix: this.latestFix,
        integrity: evaluateLocationIntegrity(this.latestFix),
        unexpectedJumpDetected: false,
      };
      return snapshot;
    }

    const fix: GpsFix = {
      latitude: raw.latitude,
      longitude: raw.longitude,
      altitudeMeters: typeof raw.altitudeMeters === 'number' ? raw.altitudeMeters : null,
      accuracyMeters: typeof raw.accuracyMeters === 'number' ? raw.accuracyMeters : null,
      compassBearing: typeof raw.compassBearing === 'number' ? raw.compassBearing : null,
      speedMetersPerSec: typeof raw.speedMetersPerSec === 'number' ? raw.speedMetersPerSec : null,
      timestampMs: typeof raw.timestampMs === 'number' ? raw.timestampMs : Date.now(),
      provider: raw.provider ?? 'fused',
      isCoarseOnly: locationPermissionService.isApproximateOnly(),
      isMockProvider: Boolean(raw.isMockProvider),
    };

    const jump = this.latestFix ? detectUnexpectedLocationJump(this.latestFix, fix) : { isUnexpectedJump: false };
    this.latestFix = fix;

    const snapshot: LocationSnapshot = {
      fix,
      integrity: evaluateLocationIntegrity(fix),
      unexpectedJumpDetected: jump.isUnexpectedJump,
    };

    for (const l of this.listeners) {
      l(snapshot);
    }
    return snapshot;
  }

  getCaptureTimeSnapshot(nowMs: number = Date.now()): LocationSnapshot {
    return {
      fix: this.latestFix,
      integrity: evaluateLocationIntegrity(this.latestFix, nowMs),
      unexpectedJumpDetected: false,
    };
  }

  subscribe(listener: (snapshot: LocationSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const locationService = new LocationService();
