import { create } from 'zustand';
import {
  BUILTIN_WATERMARK_TEMPLATES,
  evaluateLocationIntegrity,
  type CoordinateFormat,
  type GpsFix,
  type LocationIntegrityResult,
  type WatermarkConfig,
  type WatermarkTemplateId,
} from '@geosnap/shared';
import { getStorageAdapter, STORAGE_KEYS } from '../services/StorageService';
import type { ReverseGeocodedAddress } from '../services/ReverseGeocodingService';

export interface CapturedPhotoRecord {
  id: string;
  watermarkedUri: string;
  originalUri: string | null;
  width: number;
  height: number;
  fix: GpsFix | null;
  locationStatus: LocationIntegrityResult['status'];
  addressFormatted: string | null;
  city: string | null;
  projectId: string | null;
  templateId: WatermarkTemplateId;
  capturedAtMs: number;
  locationFixTimestampMs?: number | null;
  processedTimestampMs?: number;
  savedTimestampMs?: number;
  timeZone: string;
  deletedAtMs: number | null;
}

export interface ProjectCollection {
  id: string;
  name: string;
  createdAtMs: number;
}

interface GeoSnapState {
  preserveOriginal: boolean;
  stripLocationOnExport: boolean;
  coordinateFormat: CoordinateFormat;
  activeTemplateId: WatermarkTemplateId;
  watermarkConfigs: Record<WatermarkTemplateId, WatermarkConfig>;
  currentFix: GpsFix | null;
  locationIntegrity: LocationIntegrityResult;
  currentAddress: string | null;
  currentStructuredAddress: ReverseGeocodedAddress | null;
  currentCity: string | null;
  activeProjectId: string | null;
  projects: ProjectCollection[];
  photos: CapturedPhotoRecord[];

  setPreserveOriginal: (preserve: boolean) => void;
  setStripLocationOnExport: (strip: boolean) => void;
  setCoordinateFormat: (format: CoordinateFormat) => void;
  hydratePreferences: () => Promise<void>;
  setActiveTemplate: (id: WatermarkTemplateId) => void;
  updateActiveWatermark: (patch: Partial<WatermarkConfig>) => void;
  updateGpsFix: (
    fix: GpsFix | null,
    address?: string | null,
    city?: string | null,
    structured?: ReverseGeocodedAddress | null,
  ) => void;
  addPhoto: (photo: CapturedPhotoRecord) => void;
  softDeletePhoto: (id: string) => void;
  restorePhoto: (id: string) => void;
  createProject: (name: string) => void;
  setActiveProject: (id: string | null) => void;
}

export const useGeoSnapStore = create<GeoSnapState>((set) => ({
  preserveOriginal: true,
  stripLocationOnExport: false,
  coordinateFormat: 'DD',
  activeTemplateId: 'construction',
  watermarkConfigs: { ...BUILTIN_WATERMARK_TEMPLATES },
  currentFix: null,
  locationIntegrity: evaluateLocationIntegrity(null),
  currentAddress: null,
  currentStructuredAddress: null,
  currentCity: null,
  activeProjectId: null,
  projects: [],
  photos: [],

  setPreserveOriginal: (preserveOriginal) => {
    void getStorageAdapter().setItem(STORAGE_KEYS.PRESERVE_ORIGINAL, String(preserveOriginal));
    set({ preserveOriginal });
  },
  setStripLocationOnExport: (stripLocationOnExport) => {
    void getStorageAdapter().setItem(
      STORAGE_KEYS.STRIP_LOCATION_ON_EXPORT,
      String(stripLocationOnExport),
    );
    set({ stripLocationOnExport });
  },
  setCoordinateFormat: (coordinateFormat) => {
    void getStorageAdapter().setItem(STORAGE_KEYS.COORDINATE_FORMAT, coordinateFormat);
    set({ coordinateFormat });
  },
  hydratePreferences: async () => {
    const storage = getStorageAdapter();
    const [preserve, strip, format, photosJson, projectsJson] = await Promise.all([
      storage.getItem(STORAGE_KEYS.PRESERVE_ORIGINAL),
      storage.getItem(STORAGE_KEYS.STRIP_LOCATION_ON_EXPORT),
      storage.getItem(STORAGE_KEYS.COORDINATE_FORMAT),
      storage.getItem(STORAGE_KEYS.GALLERY_PHOTOS),
      storage.getItem(STORAGE_KEYS.PROJECTS),
    ]);
    let parsedPhotos: CapturedPhotoRecord[] = [];
    let parsedProjects: ProjectCollection[] = [];
    try {
      if (photosJson) parsedPhotos = JSON.parse(photosJson) as CapturedPhotoRecord[];
    } catch {
      parsedPhotos = [];
    }
    try {
      if (projectsJson) parsedProjects = JSON.parse(projectsJson) as ProjectCollection[];
    } catch {
      parsedProjects = [];
    }
    set({
      preserveOriginal: preserve === null ? true : preserve === 'true',
      stripLocationOnExport: strip === 'true',
      coordinateFormat:
        format === 'DD' || format === 'DMS' || format === 'UTM' ? format : 'DD',
      photos: Array.isArray(parsedPhotos) ? parsedPhotos : [],
      projects: Array.isArray(parsedProjects) ? parsedProjects : [],
    });
  },
  setActiveTemplate: (activeTemplateId) => set({ activeTemplateId }),

  updateActiveWatermark: (patch) =>
    set((state) => ({
      watermarkConfigs: {
        ...state.watermarkConfigs,
        [state.activeTemplateId]: {
          ...state.watermarkConfigs[state.activeTemplateId],
          ...patch,
        },
      },
    })),

  updateGpsFix: (currentFix, address = null, city = null, structured = null) =>
    set({
      currentFix,
      locationIntegrity: evaluateLocationIntegrity(currentFix),
      currentAddress: address ?? structured?.formattedAddress ?? null,
      currentStructuredAddress: structured,
      currentCity: city ?? structured?.city ?? null,
    }),

  addPhoto: (photo) =>
    set((state) => {
      const next = [photo, ...state.photos];
      void getStorageAdapter().setItem(STORAGE_KEYS.GALLERY_PHOTOS, JSON.stringify(next));
      return { photos: next };
    }),

  softDeletePhoto: (id) =>
    set((state) => {
      const next = state.photos.map((p) => (p.id === id ? { ...p, deletedAtMs: Date.now() } : p));
      void getStorageAdapter().setItem(STORAGE_KEYS.GALLERY_PHOTOS, JSON.stringify(next));
      return { photos: next };
    }),

  restorePhoto: (id) =>
    set((state) => {
      const next = state.photos.map((p) => (p.id === id ? { ...p, deletedAtMs: null } : p));
      void getStorageAdapter().setItem(STORAGE_KEYS.GALLERY_PHOTOS, JSON.stringify(next));
      return { photos: next };
    }),

  createProject: (name) =>
    set((state) => {
      const next = [
        ...state.projects,
        { id: `proj_${Date.now()}`, name: name.trim(), createdAtMs: Date.now() },
      ];
      void getStorageAdapter().setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(next));
      return { projects: next };
    }),

  setActiveProject: (activeProjectId) => set({ activeProjectId }),
}));
