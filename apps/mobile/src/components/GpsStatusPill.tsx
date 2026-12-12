import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GEOSNAP_RADIUS, type LocationIntegrityResult } from '@geosnap/shared';
import { useTheme, useTranslation } from '../hooks/useAppPreferences';

interface GpsStatusPillProps {
  integrity: LocationIntegrityResult;
  onPress?: () => void;
  overlayMode?: boolean;
}

export function GpsStatusPill({
  integrity,
  onPress,
  overlayMode = false,
}: GpsStatusPillProps) {
  const { tokens } = useTheme();
  const { t } = useTranslation();

  const statusColor =
    integrity.status === 'FRESH'
      ? tokens.statusFresh
      : integrity.status === 'APPROXIMATE'
        ? tokens.statusApproximate
        : integrity.status === 'STALE'
          ? tokens.statusStale
          : tokens.statusUnavailable;

  const statusLabel =
    integrity.status === 'FRESH'
      ? t('gps.fresh')
      : integrity.status === 'APPROXIMATE'
        ? t('gps.approximate')
        : integrity.status === 'STALE'
          ? t('gps.stale')
          : t('gps.unavailable');

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${statusLabel}${integrity.accuracyDisplay ? `, ${integrity.accuracyDisplay}` : ''}`}
      style={[
        styles.pill,
        {
          borderColor: statusColor,
          backgroundColor: overlayMode ? tokens.cameraOverlayBg : tokens.cardBg,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: statusColor }]} />
      <Text
        style={[
          styles.text,
          { color: overlayMode ? tokens.cameraOverlayText : tokens.textPrimary },
        ]}
      >
        {statusLabel}
        {integrity.accuracyDisplay ? ` (${integrity.accuracyDisplay})` : ''}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 8,
    minHeight: 34,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 12, fontWeight: '700' },
});
