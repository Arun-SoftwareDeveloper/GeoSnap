import type { DateFormatPreset } from './watermark';

/**
 * Generates a deterministic, path-safe JPEG filename for captured photos.
 */
export function buildPhotoFilename(capturedAtMs: number, shortId: string, suffix = ''): string {
  const d = new Date(capturedAtMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  const datePart = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  const timePart = `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
  const cleanId = shortId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'img';
  const cleanSuffix = suffix ? `_${suffix.replace(/[^a-zA-Z0-9_-]/g, '')}` : '';
  return `geosnap_${datePart}_${timePart}_${cleanId}${cleanSuffix}.jpg`;
}

export function formatCaptureTimestamp(
  capturedAtMs: number,
  timeZone: string,
  preset: DateFormatPreset = 'ISO',
): string {
  const date = new Date(capturedAtMs);
  if (preset === 'ISO') {
    return date.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }
  const locale = preset === 'EU_SHORT' ? 'en-GB' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      year: 'numeric',
      month: preset === 'LOCAL_MEDIUM' ? 'short' : '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: preset === 'US_SHORT',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'] as const;
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / 1024 ** idx;
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
