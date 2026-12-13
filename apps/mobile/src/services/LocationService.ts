import { NativeEventEmitter, NativeModules, type EmitterSubscription } from 'react-native';
import {
  detectUnexpectedLocationJump,
  evaluateLocationIntegrity,
  isValidWgs84Coordinate,
  type GpsFix,
  type LocationIntegrityResult,
} from '@geosnap/shared';
import { locationPermissionService } from './LocationPermissionService';
import { reverseGeocodingService, type ReverseGeocodedAddress } from './ReverseGeocodingService';

export interface LocationSnapshot {
  fix: GpsFix | null;
  integrity: LocationIntegrityResult;
  address: ReverseGeocodedAddress | null;
  addressStatus: 'resolved' | 'unavailable' | 'acquiring';
  servicesEnabled: boolean;
  unexpectedJumpDetected: boolean;
}

export class LocationService {
  private isRunning = false;
  private subscription: EmitterSubscription | null = null;
  private latestFix: GpsFix | null = null;
  private latestAddress: ReverseGeocodedAddress | null = null;
  private lastGeocodeLat: number | null = null;
  private lastGeocodeLon: number | null = null;
  private servicesEnabled = true;
  private listeners = new Set<(snapshot: LocationSnapshot) => void>();

  async checkServicesEnabled(): Promise<boolean> {
    const native = NativeModules.GeoSnapLocation as
      | { isLocationServicesEnabled?: () => Promise<boolean> }
      | undefined;
    if (!native?.isLocationServicesEnabled) return true;
    this.servicesEnabled = await native.isLocationServicesEnabled();
    return this.servicesEnabled;
  }

  async startActiveUpdates(intervalMs = 2000): Promise<boolean> {
    if (!locationPermissionService.isGranted()) {
      return false;
    }
    await this.checkServicesEnabled();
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
      void this.handleIncomingFix(raw);
    });
    this.isRunning = true;
    await native.startUpdates(intervalMs);
    void this.refreshCurrentLocation();
    return true;
  }

  async refreshCurrentLocation(timeoutMs = 8000): Promise<LocationSnapshot> {
    await this.checkServicesEnabled();
    const native = NativeModules.GeoSnapLocation as
      | { requestCurrentLocation?: () => Promise<Partial<GpsFix> | null> }
      | undefined;

    if (!native?.requestCurrentLocation || !locationPermissionService.isGranted()) {
      return this.getCaptureTimeSnapshot();
    }

    try {
      const fixPromise = native.requestCurrentLocation();
      const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), timeoutMs),
      );
      const raw = await Promise.race([fixPromise, timeoutPromise]);
      if (raw) {
        return await this.handleIncomingFix(raw);
      }
    } catch {
      // Timeout or provider error: keep existing snapshot honestly
    }
    return this.getCaptureTimeSnapshot();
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

  async handleIncomingFix(raw: Partial<GpsFix>): Promise<LocationSnapshot> {
    if (
      typeof raw.latitude !== 'number' ||
      typeof raw.longitude !== 'number' ||
      !isValidWgs84Coordinate(raw.latitude, raw.longitude)
    ) {
      return this.getCaptureTimeSnapshot();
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

    const jump = this.latestFix
      ? detectUnexpectedLocationJump(this.latestFix, fix)
      : { isUnexpectedJump: false };
    this.latestFix = fix;

    // Reverse geocode when moved significantly or first fix
    const movedEnough =
      this.lastGeocodeLat === null ||
      this.lastGeocodeLon === null ||
      Math.abs(fix.latitude - this.lastGeocodeLat) > 0.00025 ||
      Math.abs(fix.longitude - this.lastGeocodeLon) > 0.00025;

    if (movedEnough) {
      this.lastGeocodeLat = fix.latitude;
      this.lastGeocodeLon = fix.longitude;
      const geo = await reverseGeocodingService.resolve(fix.latitude, fix.longitude);
      if (geo.status === 'resolved') {
        this.latestAddress = geo.address;
      }
    }

    const snapshot: LocationSnapshot = {
      fix,
      integrity: evaluateLocationIntegrity(fix),
      address: this.latestAddress,
      addressStatus: this.latestAddress ? 'resolved' : 'unavailable',
      servicesEnabled: this.servicesEnabled,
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
      address: this.latestAddress,
      addressStatus: this.latestAddress ? 'resolved' : 'unavailable',
      servicesEnabled: this.servicesEnabled,
      unexpectedJumpDetected: false,
    };
  }

  subscribe(listener: (snapshot: LocationSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const locationService = new LocationService();
