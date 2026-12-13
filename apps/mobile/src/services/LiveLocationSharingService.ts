import { formatCaptureTimestamp, formatDecimalDegrees, type GpsFix } from '@geosnap/shared';
import type { ReverseGeocodedAddress } from './ReverseGeocodingService';

export type LiveShareDurationMinutes = 15 | 60 | 480;

export interface ActiveLiveShareSession {
  shareId: string;
  revokeToken: string;
  durationMinutes: LiveShareDurationMinutes;
  startedAtMs: number;
  expiresAtMs: number;
}

export type LiveShareStartResult =
  | { status: 'active'; session: ActiveLiveShareSession }
  | { status: 'unavailable'; reason: string };

export function formatLocationShareMessage(
  fix: GpsFix,
  address: ReverseGeocodedAddress | null,
  timeZone: string,
): string {
  const coords = formatDecimalDegrees(fix.latitude, fix.longitude);
  const acc = fix.accuracyMeters !== null ? `±${Math.round(fix.accuracyMeters)} m` : 'Unknown';
  const alt = fix.altitudeMeters !== null ? `${fix.altitudeMeters.toFixed(1)} m` : 'Unavailable';
  const when = formatCaptureTimestamp(fix.timestampMs, timeZone, 'LOCAL_MEDIUM');
  const mapUrl = `https://maps.google.com/?q=${fix.latitude.toFixed(6)},${fix.longitude.toFixed(6)}`;

  return [
    'GeoSnap Location',
    address?.formattedAddress ? `Address: ${address.formattedAddress}` : 'Address: Unavailable',
    `Coordinates: ${coords} (${fix.latitude.toFixed(6)}, ${fix.longitude.toFixed(6)})`,
    `Accuracy: ${acc} | Altitude: ${alt}`,
    `Time: ${when} (${timeZone})`,
    `Map: ${mapUrl}`,
  ].join('\n');
}

export class LiveLocationSharingService {
  private backendUrl: string | null;
  private activeSession: ActiveLiveShareSession | null = null;

  constructor(backendUrl: string | null = null) {
    this.backendUrl = backendUrl;
  }

  setBackendUrl(url: string | null): void {
    this.backendUrl = url;
  }

  isBackendConfigured(): boolean {
    return Boolean(this.backendUrl && this.backendUrl.startsWith('https://'));
  }

  getActiveSession(nowMs: number = Date.now()): ActiveLiveShareSession | null {
    if (!this.activeSession) return null;
    if (nowMs >= this.activeSession.expiresAtMs) {
      this.activeSession = null;
      return null;
    }
    return this.activeSession;
  }

  async startSession(params: {
    consentGranted: boolean;
    durationMinutes: LiveShareDurationMinutes;
    fix: GpsFix;
  }): Promise<LiveShareStartResult> {
    if (!params.consentGranted) {
      return { status: 'unavailable', reason: 'Explicit user consent is required.' };
    }
    if (!this.backendUrl) {
      return {
        status: 'unavailable',
        reason: 'Live sharing backend server is not configured. Use Current Location Share instead.',
      };
    }

    try {
      const res = await fetch(`${this.backendUrl}/api/v1/location-shares`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consentGranted: true,
          durationMinutes: params.durationMinutes,
          latitude: params.fix.latitude,
          longitude: params.fix.longitude,
          accuracyMeters: params.fix.accuracyMeters,
        }),
      });
      if (!res.ok) {
        return { status: 'unavailable', reason: 'Backend rejected live sharing request.' };
      }
      const data = (await res.json()) as {
        shareId: string;
        revokeToken: string;
        expiresAtMs: number;
      };
      this.activeSession = {
        shareId: data.shareId,
        revokeToken: data.revokeToken,
        durationMinutes: params.durationMinutes,
        startedAtMs: Date.now(),
        expiresAtMs: data.expiresAtMs,
      };
      return { status: 'active', session: this.activeSession };
    } catch {
      return { status: 'unavailable', reason: 'Network error starting live location session.' };
    }
  }

  async stopAndRevoke(): Promise<void> {
    const session = this.activeSession;
    this.activeSession = null;
    if (!session || !this.backendUrl) return;
    try {
      await fetch(`${this.backendUrl}/api/v1/location-shares/${session.shareId}/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revokeToken: session.revokeToken }),
      });
    } catch {
      // Local session cleared immediately even if offline
    }
  }
}

export const liveLocationSharingService = new LiveLocationSharingService();
