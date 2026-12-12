export type ResolvedThemeScheme = 'light' | 'dark';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface ThemeTokens {
  scheme: ResolvedThemeScheme;
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  borderSubtle: string;
  divider: string;
  brandPrimary: string;
  brandPrimaryHover: string;
  brandPrimaryMuted: string;
  buttonPrimaryBg: string;
  buttonPrimaryText: string;
  buttonSecondaryBg: string;
  buttonSecondaryText: string;
  cardBg: string;
  cardBorder: string;
  navBg: string;
  navBorder: string;
  cameraOverlayBg: string;
  cameraOverlayText: string;
  dialogBg: string;
  dialogBackdrop: string;
  statusFresh: string;
  statusApproximate: string;
  statusStale: string;
  statusUnavailable: string;
}

export const GEOSNAP_COLORS = {
  dark: {
    bgCanvas: '#101B2D', // Midnight Navy
    bgSurface: '#183B56', // Deep Blue
    bgElevated: '#1F496B',
    textPrimary: '#FFFFFF',
    textSecondary: '#B8CCE0',
    borderSubtle: '#264E70',
  },
  light: {
    bgCanvas: '#F8FAFC',
    bgSurface: '#FFFFFF',
    bgElevated: '#F1F5F9',
    textPrimary: '#101B2D',
    textSecondary: '#475569',
    borderSubtle: '#E2E8F0',
  },
  brand: {
    primary: '#19D3C5', // Electric Teal
    primaryHover: '#45C6F2', // Cyan
    primaryMuted: 'rgba(25, 211, 197, 0.14)',
  },
  status: {
    fresh: '#10B981',
    approximate: '#F59E0B',
    stale: '#F97316',
    unavailable: '#EF4444',
  },
} as const;

export function getThemeTokens(scheme: ResolvedThemeScheme): ThemeTokens {
  if (scheme === 'light') {
    return {
      scheme: 'light',
      bgCanvas: GEOSNAP_COLORS.light.bgCanvas,
      bgSurface: GEOSNAP_COLORS.light.bgSurface,
      bgElevated: GEOSNAP_COLORS.light.bgElevated,
      textPrimary: GEOSNAP_COLORS.light.textPrimary,
      textSecondary: GEOSNAP_COLORS.light.textSecondary,
      textInverse: '#FFFFFF',
      borderSubtle: GEOSNAP_COLORS.light.borderSubtle,
      divider: '#E2E8F0',
      brandPrimary: '#0284C7', // WCAG AA contrast on light surfaces
      brandPrimaryHover: '#0369A1',
      brandPrimaryMuted: 'rgba(2, 132, 199, 0.12)',
      buttonPrimaryBg: '#0284C7',
      buttonPrimaryText: '#FFFFFF',
      buttonSecondaryBg: '#E2E8F0',
      buttonSecondaryText: '#0F172A',
      cardBg: '#FFFFFF',
      cardBorder: '#E2E8F0',
      navBg: '#FFFFFF',
      navBorder: '#E2E8F0',
      cameraOverlayBg: 'rgba(11, 15, 20, 0.80)',
      cameraOverlayText: '#F8FAFC',
      dialogBg: '#FFFFFF',
      dialogBackdrop: 'rgba(15, 23, 42, 0.55)',
      statusFresh: '#059669',
      statusApproximate: '#D97706',
      statusStale: '#EA580C',
      statusUnavailable: '#DC2626',
    };
  }

  return {
    scheme: 'dark',
    bgCanvas: GEOSNAP_COLORS.dark.bgCanvas,
    bgSurface: GEOSNAP_COLORS.dark.bgSurface,
    bgElevated: GEOSNAP_COLORS.dark.bgElevated,
    textPrimary: GEOSNAP_COLORS.dark.textPrimary,
    textSecondary: GEOSNAP_COLORS.dark.textSecondary,
    textInverse: '#0F172A',
    borderSubtle: GEOSNAP_COLORS.dark.borderSubtle,
    divider: '#1E293B',
    brandPrimary: GEOSNAP_COLORS.brand.primary,
    brandPrimaryHover: GEOSNAP_COLORS.brand.primaryHover,
    brandPrimaryMuted: GEOSNAP_COLORS.brand.primaryMuted,
    buttonPrimaryBg: '#0EA5E9',
    buttonPrimaryText: '#FFFFFF',
    buttonSecondaryBg: '#1B2430',
    buttonSecondaryText: '#F8FAFC',
    cardBg: '#131A22',
    cardBorder: '#263241',
    navBg: '#131A22',
    navBorder: '#263241',
    cameraOverlayBg: 'rgba(11, 15, 20, 0.82)',
    cameraOverlayText: '#F8FAFC',
    dialogBg: '#131A22',
    dialogBackdrop: 'rgba(0, 0, 0, 0.72)',
    statusFresh: GEOSNAP_COLORS.status.fresh,
    statusApproximate: GEOSNAP_COLORS.status.approximate,
    statusStale: GEOSNAP_COLORS.status.stale,
    statusUnavailable: GEOSNAP_COLORS.status.unavailable,
  };
}

export const GEOSNAP_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const GEOSNAP_RADIUS = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const GEOSNAP_TYPOGRAPHY = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800' as const },
  h1: { fontSize: 24, lineHeight: 30, fontWeight: '800' as const },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const },
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  micro: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const },
} as const;

export const GEOSNAP_ICON_SIZES = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const GEOSNAP_MOTION = {
  instant: 80,
  fast: 150,
  normal: 240,
  slow: 360,
} as const;

export const GEOSNAP_Z_INDEX = {
  base: 0,
  overlay: 10,
  sticky: 20,
  modal: 30,
  toast: 40,
} as const;
