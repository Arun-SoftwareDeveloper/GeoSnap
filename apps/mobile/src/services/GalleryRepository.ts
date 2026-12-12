import type { CapturedPhotoRecord } from '../store/useGeoSnapStore';

export interface GalleryFilter {
  projectId?: string | null;
  city?: string | null;
  fromMs?: number | null;
  toMs?: number | null;
  includeDeleted?: boolean;
}

export function filterGalleryPhotos(
  photos: CapturedPhotoRecord[],
  filter: GalleryFilter,
): CapturedPhotoRecord[] {
  return photos.filter((p) => {
    const isDeleted = p.deletedAtMs !== null;
    if (filter.includeDeleted ? !isDeleted : isDeleted) return false;
    if (filter.projectId && p.projectId !== filter.projectId) return false;
    if (filter.city && (p.city ?? '').toLowerCase() !== filter.city.toLowerCase()) return false;
    if (filter.fromMs && p.capturedAtMs < filter.fromMs) return false;
    if (filter.toMs && p.capturedAtMs > filter.toMs) return false;
    return true;
  });
}
