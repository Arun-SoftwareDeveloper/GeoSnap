import {
  buildPhotoFilename,
  evaluateLocationIntegrity,
  type GpsFix,
  type LocationStatus,
} from '@geosnap/shared';

export interface ExifMetadataPayload {
  filePath: string;
  latitude: number | null;
  longitude: number | null;
  altitudeMeters: number | null;
  bearingDegrees: number | null;
  exifTimestamp: string;
  locationStatus: LocationStatus;
}

export function formatExifTimestamp(epochMs: number): string {
  const d = new Date(epochMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}:${pad(d.getUTCMonth() + 1)}:${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export function validateSafeLocalPath(filePath: string): boolean {
  if (!filePath || filePath.includes('..') || filePath.includes('\0')) {
    return false;
  }
  return true;
}

export function buildExifPayload(
  filePath: string,
  fix: GpsFix | null,
  capturedAtMs: number,
): ExifMetadataPayload {
  if (!validateSafeLocalPath(filePath)) {
    throw new Error('Unsafe file path rejected by ImageProcessingService.');
  }
  const integrity = evaluateLocationIntegrity(fix, capturedAtMs);
  return {
    filePath,
    latitude: fix ? fix.latitude : null,
    longitude: fix ? fix.longitude : null,
    altitudeMeters: fix ? fix.altitudeMeters : null,
    bearingDegrees: fix ? fix.compassBearing : null,
    exifTimestamp: formatExifTimestamp(capturedAtMs),
    locationStatus: integrity.status,
  };
}

export function getOutputFilenames(
  capturedAtMs: number,
  photoId: string,
  preserveOriginal: boolean,
): { watermarkedFilename: string; originalFilename: string | null } {
  return {
    watermarkedFilename: buildPhotoFilename(capturedAtMs, photoId, 'wm'),
    originalFilename: preserveOriginal ? buildPhotoFilename(capturedAtMs, photoId, 'orig') : null,
  };
}

export interface ExportMetadataSummary {
  includeExifGps: boolean;
  latitude: number | null;
  longitude: number | null;
  altitudeMeters: number | null;
  addressFormatted: string | null;
}

export function prepareExportMetadata(
  fix: GpsFix | null,
  addressFormatted: string | null,
  stripLocationOnExport: boolean,
): ExportMetadataSummary {
  if (stripLocationOnExport || !fix) {
    return {
      includeExifGps: false,
      latitude: null,
      longitude: null,
      altitudeMeters: null,
      addressFormatted: null,
    };
  }
  return {
    includeExifGps: true,
    latitude: fix.latitude,
    longitude: fix.longitude,
    altitudeMeters: fix.altitudeMeters,
    addressFormatted,
  };
}
