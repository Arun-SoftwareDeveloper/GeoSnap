import type { CoordinateFormat } from './location';

export type WatermarkTemplateId =
  | 'travel'
  | 'construction'
  | 'real_estate'
  | 'inspection'
  | 'delivery'
  | 'minimal';

export type WatermarkPosition =
  | 'bottom-left'
  | 'bottom-right'
  | 'bottom-bar'
  | 'top-left'
  | 'top-bar';

export type WatermarkAlignment = 'left' | 'center' | 'right';

export type MapThumbnailStyle = 'none' | 'standard' | 'satellite' | 'terrain' | 'dark';

export type DateFormatPreset = 'ISO' | 'LOCAL_MEDIUM' | 'US_SHORT' | 'EU_SHORT';

export interface WatermarkConfig {
  templateId: WatermarkTemplateId;
  name: string;
  position: WatermarkPosition;
  alignment: WatermarkAlignment;
  opacity: number; // 0.2 to 1.0
  fontFamily: 'system' | 'mono' | 'serif';
  mapStyle: MapThumbnailStyle;
  coordinateFormat: CoordinateFormat;
  dateFormat: DateFormatPreset;
  showCoordinates: boolean;
  showAddress: boolean;
  showAltitude: boolean;
  showCompass: boolean;
  showAccuracy: boolean;
  showWeather: boolean;
  showCustomTitle: boolean;
  customText: string;
  companyName: string;
  logoUri: string | null;
}

export const BUILTIN_WATERMARK_TEMPLATES: Record<WatermarkTemplateId, WatermarkConfig> = {
  construction: {
    templateId: 'construction',
    name: 'Construction Site',
    position: 'bottom-bar',
    alignment: 'left',
    opacity: 0.9,
    fontFamily: 'mono',
    mapStyle: 'satellite',
    coordinateFormat: 'DD',
    dateFormat: 'ISO',
    showCoordinates: true,
    showAddress: true,
    showAltitude: true,
    showCompass: true,
    showAccuracy: true,
    showWeather: false,
    showCustomTitle: false,
    customText: 'SITE PROGRESS LOG',
    companyName: '',
    logoUri: null,
  },
  inspection: {
    templateId: 'inspection',
    name: 'Field Inspection',
    position: 'bottom-bar',
    alignment: 'left',
    opacity: 0.92,
    fontFamily: 'mono',
    mapStyle: 'standard',
    coordinateFormat: 'DD',
    dateFormat: 'ISO',
    showCoordinates: true,
    showAddress: true,
    showAltitude: true,
    showCompass: true,
    showAccuracy: true,
    showWeather: true,
    showCustomTitle: false,
    customText: 'INSPECTION RECORD',
    companyName: '',
    logoUri: null,
  },
  real_estate: {
    templateId: 'real_estate',
    name: 'Real Estate',
    position: 'bottom-left',
    alignment: 'left',
    opacity: 0.85,
    fontFamily: 'system',
    mapStyle: 'standard',
    coordinateFormat: 'DD',
    dateFormat: 'LOCAL_MEDIUM',
    showCoordinates: true,
    showAddress: true,
    showAltitude: false,
    showCompass: false,
    showAccuracy: false,
    showWeather: false,
    showCustomTitle: false,
    customText: '',
    companyName: '',
    logoUri: null,
  },
  delivery: {
    templateId: 'delivery',
    name: 'Proof of Delivery',
    position: 'bottom-bar',
    alignment: 'left',
    opacity: 0.9,
    fontFamily: 'system',
    mapStyle: 'none',
    coordinateFormat: 'DD',
    dateFormat: 'LOCAL_MEDIUM',
    showCoordinates: true,
    showAddress: true,
    showAltitude: false,
    showCompass: false,
    showAccuracy: true,
    showWeather: false,
    showCustomTitle: false,
    customText: 'DELIVERED',
    companyName: '',
    logoUri: null,
  },
  travel: {
    templateId: 'travel',
    name: 'Travel Journal',
    position: 'bottom-left',
    alignment: 'left',
    opacity: 0.8,
    fontFamily: 'serif',
    mapStyle: 'terrain',
    coordinateFormat: 'DMS',
    dateFormat: 'LOCAL_MEDIUM',
    showCoordinates: true,
    showAddress: true,
    showAltitude: true,
    showCompass: false,
    showAccuracy: false,
    showWeather: true,
    showCustomTitle: false,
    customText: '',
    companyName: '',
    logoUri: null,
  },
  minimal: {
    templateId: 'minimal',
    name: 'Minimal Telemetry',
    position: 'bottom-right',
    alignment: 'right',
    opacity: 0.78,
    fontFamily: 'mono',
    mapStyle: 'none',
    coordinateFormat: 'DD',
    dateFormat: 'ISO',
    showCoordinates: true,
    showAddress: false,
    showAltitude: false,
    showCompass: false,
    showAccuracy: true,
    showWeather: false,
    showCustomTitle: false,
    customText: '',
    companyName: '',
    logoUri: null,
  },
};
