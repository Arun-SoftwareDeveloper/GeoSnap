import { describe, it, expect } from 'vitest';
import {
  buildExifPayload,
  formatExifTimestamp,
  getOutputFilenames,
  prepareExportMetadata,
  validateSafeLocalPath,
} from '../ImageProcessingService';
import { filterGalleryPhotos } from '../GalleryRepository';
import type { CapturedPhotoRecord } from '../../store/useGeoSnapStore';

describe('ImageProcessingService', () => {
  it('rejects path traversal and null bytes', () => {
    expect(validateSafeLocalPath('/data/user/0/app.geosnap.android/files/photo.jpg')).toBe(true);
    expect(validateSafeLocalPath('../secret/photo.jpg')).toBe(false);
    expect(() => buildExifPayload('../bad.jpg', null, Date.now())).toThrow();
  });

  it('formats EXIF GPS payload and preserves original filename when enabled', () => {
    const ts = Date.UTC(2026, 11, 12, 10, 30, 0);
    expect(formatExifTimestamp(ts)).toBe('2026:12:12 10:30:00');

    const payload = buildExifPayload(
      '/data/files/img.jpg',
      {
        latitude: 12.9716,
        longitude: 77.5946,
        altitudeMeters: 920,
        accuracyMeters: 6,
        compassBearing: 45,
        timestampMs: ts - 1000,
      },
      ts,
    );
    expect(payload.locationStatus).toBe('FRESH');
    expect(payload.latitude).toBe(12.9716);

    const names = getOutputFilenames(ts, 'gs_123', true);
    expect(names.watermarkedFilename).toContain('_wm.jpg');
    expect(names.originalFilename).toContain('_orig.jpg');

    const fix = {
      latitude: 12.9716,
      longitude: 77.5946,
      altitudeMeters: 920,
      accuracyMeters: 6,
      compassBearing: 45,
      timestampMs: ts - 1000,
    };
    const stripped = prepareExportMetadata(fix, 'MG Road', true);
    expect(stripped.includeExifGps).toBe(false);
    expect(stripped.latitude).toBeNull();
    expect(stripped.addressFormatted).toBeNull();

    const preserved = prepareExportMetadata(fix, 'MG Road', false);
    expect(preserved.includeExifGps).toBe(true);
    expect(preserved.latitude).toBe(12.9716);
  });
});

describe('GalleryRepository filtering', () => {
  const sample: CapturedPhotoRecord[] = [
    {
      id: '1',
      watermarkedUri: '/a.jpg',
      originalUri: '/a_orig.jpg',
      width: 4000,
      height: 3000,
      fix: null,
      locationStatus: 'FRESH',
      addressFormatted: 'MG Road',
      city: 'Bengaluru',
      projectId: 'proj_1',
      templateId: 'construction',
      capturedAtMs: 1000,
      timeZone: 'Asia/Kolkata',
      deletedAtMs: null,
    },
    {
      id: '2',
      watermarkedUri: '/b.jpg',
      originalUri: null,
      width: 4000,
      height: 3000,
      fix: null,
      locationStatus: 'UNAVAILABLE',
      addressFormatted: null,
      city: 'Chennai',
      projectId: 'proj_2',
      templateId: 'delivery',
      capturedAtMs: 2000,
      timeZone: 'Asia/Kolkata',
      deletedAtMs: 3000,
    },
  ];

  it('filters active photos by project and city', () => {
    expect(filterGalleryPhotos(sample, { city: 'Bengaluru' }).map((p) => p.id)).toEqual(['1']);
    expect(filterGalleryPhotos(sample, { projectId: 'proj_2' })).toEqual([]);
    expect(filterGalleryPhotos(sample, { includeDeleted: true }).map((p) => p.id)).toEqual(['2']);
  });
});
