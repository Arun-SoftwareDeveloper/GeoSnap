import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { GEOSNAP_RADIUS, type GpsFix } from '@geosnap/shared';
import type { ReverseGeocodedAddress } from '../services/ReverseGeocodingService';

export function formatReferenceTimestamp(ms: number): string {
  const d = new Date(ms);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = days[d.getDay()] ?? 'Day';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  let hours = d.getHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const hh = String(hours).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const offsetMin = -d.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMin);
  const offH = String(Math.floor(absMin / 60)).padStart(2, '0');
  const offM = String(absMin % 60).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}/${yyyy} ${hh}:${min} ${ampm} GMT ${sign}${offH}:${offM}`;
}

export function buildWatermarkStampFields(params: {
  fix: GpsFix | null;
  address: ReverseGeocodedAddress | null;
  timestampMs: number;
  showCustomTitle: boolean;
  customText: string;
}) {
  const { fix, address, timestampMs, showCustomTitle, customText } = params;
  const cityStateCountry = address
    ? [address.city || address.locality, address.state, address.country].filter(Boolean).join(', ')
    : '';
  const isIndia = address?.country?.toLowerCase() === 'india';
  const headline = cityStateCountry
    ? `${cityStateCountry}${isIndia ? ' 🇮🇳' : ''}`
    : fix
      ? 'Resolving Location...'
      : 'Location Unavailable';

  const addressLine =
    address?.formattedAddress ??
    (fix ? 'Resolving street address...' : 'Enable GPS to stamp location address');

  const coordsLine = fix
    ? `Lat ${fix.latitude.toFixed(6)}° Long ${fix.longitude.toFixed(6)}°`
    : 'Lat --.------° Long --.------°';

  const timestampLine = formatReferenceTimestamp(timestampMs);
  const noteLine =
    showCustomTitle && customText.trim().length > 0
      ? `Note : ${customText.trim()}`
      : 'Note : Captured by GeoSnap';

  return {
    headline,
    addressLine,
    coordsLine,
    timestampLine,
    noteLine,
  };
}

export interface GpsWatermarkCardProps {
  headline: string;
  address: string;
  coords: string;
  timestampLine: string;
  noteLine?: string | null;
  opacity?: number;
  isDark?: boolean;
  showMap?: boolean;
  bearingDeg?: number | null;
}

export function GeoSnapMiniLogo({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id="wmLogoGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#19D3C5" />
          <Stop offset="1" stopColor="#45C6F2" />
        </LinearGradient>
      </Defs>
      <Rect width="64" height="64" rx="14" fill="#101B2D" />
      <Path
        d="M32 10C22.059 10 14 18.059 14 28C14 40.5 32 54 32 54C32 54 50 40.5 50 28C50 18.059 41.941 10 32 10Z"
        stroke="url(#wmLogoGrad)"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <Circle cx="32" cy="28" r="7" fill="url(#wmLogoGrad)" />
    </Svg>
  );
}

function MiniMapTile({ bearingDeg }: { bearingDeg?: number | null }) {
  const rotation = typeof bearingDeg === 'number' && Number.isFinite(bearingDeg) ? bearingDeg : 35;
  return (
    <View style={styles.mapTile}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Rect width="100" height="100" fill="#2A342B" />
        {/* Subtle terrain blocks */}
        <Rect x="6" y="8" width="22" height="18" rx="2" fill="#3B4739" />
        <Rect x="34" y="6" width="26" height="20" rx="2" fill="#4A4236" />
        <Rect x="66" y="10" width="26" height="16" rx="2" fill="#364237" />
        <Rect x="8" y="34" width="20" height="28" rx="2" fill="#453E34" />
        <Rect x="36" y="34" width="24" height="22" rx="2" fill="#374338" />
        <Rect x="68" y="34" width="24" height="26" rx="2" fill="#4C463B" />
        <Rect x="8" y="68" width="26" height="24" rx="2" fill="#39463A" />
        <Rect x="40" y="64" width="22" height="28" rx="2" fill="#443D33" />
        <Rect x="68" y="66" width="26" height="24" rx="2" fill="#344036" />
        {/* Road lines */}
        <Line x1="0" y1="30" x2="100" y2="32" stroke="#68736A" strokeWidth="3.5" />
        <Line x1="0" y1="62" x2="100" y2="60" stroke="#5A635C" strokeWidth="2.5" />
        <Line x1="31" y1="0" x2="33" y2="100" stroke="#68736A" strokeWidth="3" />
        <Line x1="63" y1="0" x2="65" y2="100" stroke="#5A635C" strokeWidth="2.5" />
        {/* Compass cone */}
        <Path
          d="M50 50 L36 22 A28 28 0 0 1 64 22 Z"
          fill="rgba(69, 198, 242, 0.32)"
          transform={`rotate(${rotation} 50 50)`}
        />
        {/* Red location pin */}
        <Path
          d="M50 26C43.4 26 38 31.4 38 38C38 46.8 50 58 50 58C50 58 62 46.8 62 38C62 31.4 56.6 26 50 26Z"
          fill="#EF4444"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <Circle cx="50" cy="38" r="4" fill="#7F1D1D" />
      </Svg>
    </View>
  );
}

export function GpsWatermarkCard({
  headline,
  address,
  coords,
  timestampLine,
  noteLine,
  opacity = 0.9,
  isDark = true,
  showMap = true,
  bearingDeg = null,
}: GpsWatermarkCardProps) {
  const cardBg = isDark
    ? `rgba(22, 26, 30, ${Math.min(0.92, Math.max(0.55, opacity * 0.88))})`
    : `rgba(255, 255, 255, ${Math.min(0.95, Math.max(0.65, opacity * 0.92))})`;
  const primaryText = isDark ? '#FFFFFF' : '#101B2D';
  const secondaryText = isDark ? '#E2E8F0' : '#334155';

  return (
    <View style={styles.wrapper}>
      {/* Top-right GeoSnap brand badge tab flush with info card */}
      <View style={styles.badgeRow}>
        <View style={[styles.brandTab, { backgroundColor: cardBg }]}>
          <GeoSnapMiniLogo size={14} />
          <Text style={[styles.brandTabText, { color: primaryText }]}>GeoSnap</Text>
        </View>
      </View>

      {/* Main 2-column row: Map Tile + Info Card */}
      <View style={styles.mainRow}>
        {showMap ? <MiniMapTile bearingDeg={bearingDeg} /> : null}

        <View style={[styles.infoCard, { backgroundColor: cardBg }]}>
          <Text style={[styles.headline, { color: primaryText }]} numberOfLines={1}>
            {headline}
          </Text>
          <Text style={[styles.address, { color: secondaryText }]} numberOfLines={2}>
            {address}
          </Text>
          <Text style={[styles.detail, { color: secondaryText }]} numberOfLines={1}>
            {coords}
          </Text>
          <Text style={[styles.detail, { color: secondaryText }]} numberOfLines={1}>
            {timestampLine}
          </Text>
          {noteLine ? (
            <Text style={[styles.note, { color: secondaryText }]} numberOfLines={1}>
              {noteLine}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: -1,
  },
  brandTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderTopLeftRadius: GEOSNAP_RADIUS.sm,
    borderTopRightRadius: GEOSNAP_RADIUS.sm,
  },
  brandTabText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  mapTile: {
    width: 86,
    minHeight: 86,
    borderRadius: GEOSNAP_RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  infoCard: {
    flex: 1,
    borderTopLeftRadius: GEOSNAP_RADIUS.md,
    borderBottomLeftRadius: GEOSNAP_RADIUS.md,
    borderBottomRightRadius: GEOSNAP_RADIUS.md,
    borderTopRightRadius: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
    gap: 2,
  },
  headline: {
    fontSize: 14,
    fontWeight: '700',
  },
  address: {
    fontSize: 10.5,
    lineHeight: 13.5,
  },
  detail: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  note: {
    fontSize: 10,
    opacity: 0.92,
  },
});
