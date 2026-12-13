import {
  calculateGeodesicDistanceMeters,
  type GpsFix,
  type WatermarkTemplateId,
} from '@geosnap/shared';
import type { CapturedPhotoRecord } from '../store/useGeoSnapStore';

export type GallerySortOrder =
  | 'newest'
  | 'oldest'
  | 'nearest'
  | 'farthest'
  | 'alphabetical';

export interface GalleryFilter {
  projectId?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  country?: string | null;
  searchQuery?: string | null;
  radiusMeters?: number | null;
  referenceFix?: Pick<GpsFix, 'latitude' | 'longitude'> | null;
  hasGps?: boolean | null;
  hasAddress?: boolean | null;
  templateId?: WatermarkTemplateId | null;
  orientation?: 'portrait' | 'landscape' | null;
  fromMs?: number | null;
  toMs?: number | null;
  includeDeleted?: boolean;
}

export function countActiveFilters(filter: GalleryFilter): number {
  let count = 0;
  if (filter.projectId) count++;
  if (filter.city) count++;
  if (filter.district) count++;
  if (filter.state) count++;
  if (filter.country) count++;
  if (filter.searchQuery && filter.searchQuery.trim()) count++;
  if (filter.radiusMeters && filter.referenceFix) count++;
  if (filter.hasGps !== null && filter.hasGps !== undefined) count++;
  if (filter.hasAddress !== null && filter.hasAddress !== undefined) count++;
  if (filter.templateId) count++;
  if (filter.orientation) count++;
  if (filter.fromMs || filter.toMs) count++;
  return count;
}

export function filterGalleryPhotos(
  photos: CapturedPhotoRecord[],
  filter: GalleryFilter,
  sortBy: GallerySortOrder = 'newest',
): CapturedPhotoRecord[] {
  const q = filter.searchQuery?.trim().toLowerCase() ?? '';

  const filtered = photos.filter((p) => {
    const isDeleted = p.deletedAtMs !== null;
    if (filter.includeDeleted ? !isDeleted : isDeleted) return false;
    if (filter.projectId && p.projectId !== filter.projectId) return false;
    if (filter.city && (p.city ?? '').toLowerCase() !== filter.city.toLowerCase()) return false;
    if (filter.templateId && p.templateId !== filter.templateId) return false;
    if (filter.fromMs && p.capturedAtMs < filter.fromMs) return false;
    if (filter.toMs && p.capturedAtMs > filter.toMs) return false;

    if (filter.hasGps === true && !p.fix) return false;
    if (filter.hasGps === false && Boolean(p.fix)) return false;

    if (filter.hasAddress === true && !p.addressFormatted) return false;
    if (filter.hasAddress === false && Boolean(p.addressFormatted)) return false;

    if (filter.orientation === 'portrait' && p.height < p.width) return false;
    if (filter.orientation === 'landscape' && p.width < p.height) return false;

    if (q) {
      const haystack = `${p.addressFormatted ?? ''} ${p.city ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (filter.radiusMeters && filter.referenceFix) {
      if (!p.fix) return false;
      const dist = calculateGeodesicDistanceMeters(
        filter.referenceFix.latitude,
        filter.referenceFix.longitude,
        p.fix.latitude,
        p.fix.longitude,
      );
      if (dist > filter.radiusMeters) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'oldest') return a.capturedAtMs - b.capturedAtMs;
    if (sortBy === 'alphabetical') {
      return (a.addressFormatted ?? a.city ?? '').localeCompare(
        b.addressFormatted ?? b.city ?? '',
      );
    }
    if ((sortBy === 'nearest' || sortBy === 'farthest') && filter.referenceFix) {
      const ref = filter.referenceFix;
      const distA = a.fix
        ? calculateGeodesicDistanceMeters(ref.latitude, ref.longitude, a.fix.latitude, a.fix.longitude)
        : Number.POSITIVE_INFINITY;
      const distB = b.fix
        ? calculateGeodesicDistanceMeters(ref.latitude, ref.longitude, b.fix.latitude, b.fix.longitude)
        : Number.POSITIVE_INFINITY;
      return sortBy === 'nearest' ? distA - distB : distB - distA;
    }
    return b.capturedAtMs - a.capturedAtMs;
  });

  return sorted;
}
