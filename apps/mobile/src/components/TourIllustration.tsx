import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { useTheme } from '../hooks/useAppPreferences';

export function TourIllustration({ slideIndex }: { slideIndex: number }) {
  const { tokens } = useTheme();
  const primary = tokens.brandPrimary;
  const surface = tokens.bgElevated;
  const text = tokens.textPrimary;
  const muted = tokens.textSecondary;

  switch (slideIndex) {
    case 0: // Welcome / GeoSnap Aperture + Pin
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="20" fill={surface} />
          <Circle cx="80" cy="58" r="28" stroke={primary} strokeWidth="3.5" />
          <Path d="M80 38c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16Z" fill={primary} />
          <Circle cx="80" cy="54" r="5" fill="#101B2D" />
        </Svg>
      );
    case 1: // GPS Camera & Live Overlay
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="16" fill={surface} />
          <Rect x="32" y="22" width="44" height="14" rx="7" fill={tokens.statusFresh} />
          <Circle cx="80" cy="52" r="14" stroke={text} strokeWidth="2.5" strokeDasharray="4 4" />
          <Rect x="30" y="72" width="100" height="28" rx="8" fill="#101B2D" stroke={primary} strokeWidth="1.5" />
          <Path d="M40 82h52M40 91h74" stroke={text} strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );
    case 2: // Honest Location Accuracy Rings
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="16" fill={surface} />
          <Circle cx="80" cy="60" r="36" stroke={muted} strokeWidth="1.5" strokeDasharray="4 4" />
          <Circle cx="80" cy="60" r="22" stroke={primary} strokeWidth="2" />
          <Circle cx="80" cy="60" r="8" fill={tokens.statusFresh} />
        </Svg>
      );
    case 3: // Professional Watermark Templates
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="14" width="120" height="92" rx="16" fill={surface} />
          <Rect x="32" y="26" width="38" height="24" rx="6" fill={primary} opacity="0.25" stroke={primary} strokeWidth="1.5" />
          <Rect x="76" y="26" width="52" height="24" rx="6" fill="#101B2D" />
          <Rect x="32" y="58" width="96" height="36" rx="8" fill="#101B2D" />
          <Path d="M42 70h48M42 81h70" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );
    case 4: // Smart Gallery & Filters
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="16" fill={surface} />
          <Rect x="32" y="24" width="44" height="34" rx="6" fill={primary} opacity="0.3" />
          <Rect x="84" y="24" width="44" height="34" rx="6" fill={primary} opacity="0.6" />
          <Rect x="32" y="64" width="44" height="34" rx="6" fill={primary} opacity="0.6" />
          <Rect x="84" y="64" width="44" height="34" rx="6" fill={primary} opacity="0.3" />
        </Svg>
      );
    case 5: // Projects & Batch Export / Share
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="16" fill={surface} />
          <Path d="M36 34h26l8 8h54v46a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6V34Z" fill="#101B2D" stroke={primary} strokeWidth="2" />
          <Path d="M80 78V54M70 64l10-10 10 10" stroke={primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    default: // Privacy Shield & Offline Control
      return (
        <Svg width={160} height={120} viewBox="0 0 160 120" fill="none">
          <Rect x="20" y="10" width="120" height="100" rx="16" fill={surface} />
          <G>
            <Path d="M80 24l30 12v22c0 19-13 33-30 40-17-7-30-21-30-40V36l30-12Z" fill="#101B2D" stroke={tokens.statusFresh} strokeWidth="2.5" />
            <Path d="M68 60l8 8 16-16" stroke={tokens.statusFresh} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </G>
        </Svg>
      );
  }
}
