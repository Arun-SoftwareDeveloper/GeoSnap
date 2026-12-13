import { describe, it, expect } from 'vitest';
import { countActiveFilters, filterGalleryPhotos } from '../GalleryRepository';
import {
  LiveLocationSharingService,
  formatLocationShareMessage,
} from '../LiveLocationSharingService';
import type { CapturedPhotoRecord } from '../../store/useGeoSnapStore';

describe('Gallery Smart Discovery & Radius Filtering', () => {
  const photos: CapturedPhotoRecord[] = [
    {
      id: 'blr',
      watermarkedUri: '/blr.jpg',
      originalUri: null,
      width: 4000,
      height: 3000,
      fix: {
        latitude: 12.9716,
        longitude: 77.5946,
        altitudeMeters: 920,
        accuracyMeters: 5,
        compassBearing: 90,
        timestampMs: 1000,
      },
      locationStatus: 'FRESH',
      addressFormatted: 'MG Road, Bengaluru',
      city: 'Bengaluru',
      projectId: null,
      templateId: 'construction',
      capturedAtMs: 2000,
      timeZone: 'Asia/Kolkata',
      deletedAtMs: null,
    },
    {
      id: 'chn',
      watermarkedUri: '/chn.jpg',
      originalUri: null,
      width: 3000,
      height: 4000,
      fix: {
        latitude: 13.0827,
        longitude: 80.2707,
        altitudeMeters: 10,
        accuracyMeters: 12,
        compassBearing: 180,
        timestampMs: 3000,
      },
      locationStatus: 'FRESH',
      addressFormatted: 'Anna Salai, Chennai',
      city: 'Chennai',
      projectId: null,
      templateId: 'delivery',
      capturedAtMs: 3000,
      timeZone: 'Asia/Kolkata',
      deletedAtMs: null,
    },
  ];

  it('filters by radius using real Haversine distance and sorts nearest first', () => {
    const ref = { latitude: 12.972, longitude: 77.595 };
    const nearby = filterGalleryPhotos(
      photos,
      { radiusMeters: 5000, referenceFix: ref },
      'nearest',
    );
    expect(nearby.map((p) => p.id)).toEqual(['blr']);
    expect(countActiveFilters({ radiusMeters: 5000, referenceFix: ref, searchQuery: 'MG' })).toBe(2);
  });

  it('filters by searchQuery, orientation, and hasGps', () => {
    expect(filterGalleryPhotos(photos, { searchQuery: 'anna' }).map((p) => p.id)).toEqual(['chn']);
    expect(filterGalleryPhotos(photos, { orientation: 'portrait' }).map((p) => p.id)).toEqual(['chn']);
    expect(filterGalleryPhotos(photos, { hasGps: false })).toEqual([]);
  });
});

describe('LiveLocationSharingService', () => {
  it('formats current location share text and reports unavailable when backend unconfigured', async () => {
    const fix = {
      latitude: 12.9716,
      longitude: 77.5946,
      altitudeMeters: 920,
      accuracyMeters: 7,
      compassBearing: null,
      timestampMs: 1_765_500_000_000,
    };
    const msg = formatLocationShareMessage(fix, null, 'Asia/Kolkata');
    expect(msg).toContain('12.971600');
    expect(msg).toContain('±7 m');

    const svc = new LiveLocationSharingService(null);
    const res = await svc.startSession({ consentGranted: true, durationMinutes: 15, fix });
    expect(res.status).toBe('unavailable');
  });
});
