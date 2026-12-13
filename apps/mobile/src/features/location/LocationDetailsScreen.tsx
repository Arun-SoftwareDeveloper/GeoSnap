import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  formatCaptureTimestamp,
  formatCardinalDirection,
  formatDecimalDegrees,
  type GpsFix,
  type LocationIntegrityResult,
} from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import type { ReverseGeocodedAddress } from '../../services/ReverseGeocodingService';
import {
  formatLocationShareMessage,
  liveLocationSharingService,
  type LiveShareDurationMinutes,
} from '../../services/LiveLocationSharingService';

interface LocationDetailsScreenProps {
  visible: boolean;
  mode: 'current' | 'photo';
  fix: GpsFix | null;
  integrity: LocationIntegrityResult;
  address: ReverseGeocodedAddress | null;
  capturedAtMs: number;
  timeZone: string;
  onClose: () => void;
}

export function LocationDetailsScreen({
  visible,
  mode,
  fix,
  integrity,
  address,
  capturedAtMs,
  timeZone,
  onClose,
}: LocationDetailsScreenProps) {
  const { tokens } = useTheme();
  const { t } = useTranslation();
  const [liveStatusMsg, setLiveStatusMsg] = useState<string | null>(null);

  const handleOpenExternalMaps = async () => {
    if (!fix) return;
    const url = `geo:${fix.latitude},${fix.longitude}?q=${fix.latitude},${fix.longitude}`;
    await Linking.openURL(url);
  };

  const handleShareLocation = async () => {
    if (!fix) return;
    const message = formatLocationShareMessage(fix, address, timeZone);
    await Share.share({ message, title: t('locationDetails.shareLocation') });
  };

  const handleStartLiveShare = async (durationMinutes: LiveShareDurationMinutes) => {
    if (!fix) return;
    const res = await liveLocationSharingService.startSession({
      consentGranted: true,
      durationMinutes,
      fix,
    });
    if (res.status === 'unavailable') {
      setLiveStatusMsg(res.reason);
      Alert.alert(t('locationDetails.liveSharingTitle'), res.reason);
    } else {
      setLiveStatusMsg(`Active (${durationMinutes} min) • ID: ${res.session.shareId}`);
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
        <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
          <Text style={[styles.title, { color: tokens.textPrimary }]}>
            {t('locationDetails.title')}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.closeText, { color: tokens.brandPrimary }]}>
              {t('preview.done')}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View
            style={[
              styles.badge,
              { backgroundColor: tokens.brandPrimaryMuted, borderColor: tokens.brandPrimary },
            ]}
          >
            <Text style={[styles.badgeText, { color: tokens.brandPrimary }]}>
              {mode === 'photo'
                ? t('locationDetails.photoCapture')
                : t('locationDetails.currentDevice')}
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
            ]}
          >
            <Text style={[styles.kicker, { color: tokens.brandPrimary }]}>
              {t('locationDetails.overview')}
            </Text>
            <Text style={[styles.primaryVal, { color: tokens.textPrimary }]}>
              {address?.formattedAddress ?? t('preview.addressUnavailable')}
            </Text>
            {address?.street ? (
              <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                Street: {address.street}
              </Text>
            ) : null}
            {address?.locality || address?.city ? (
              <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                {[address.locality, address.city, address.district, address.state, address.postalCode, address.country]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            ) : null}
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
            ]}
          >
            <Text style={[styles.kicker, { color: tokens.brandPrimary }]}>
              {t('preview.gpsHeading')}
            </Text>
            <Text style={[styles.primaryVal, { color: tokens.textPrimary }]}>
              {fix ? formatDecimalDegrees(fix.latitude, fix.longitude) : t('camera.coordsUnavailable')}
            </Text>
            {fix ? (
              <>
                <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                  Lat: {fix.latitude.toFixed(6)} | Lon: {fix.longitude.toFixed(6)}
                </Text>
                <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                  {t('preview.accuracy')}: {integrity.accuracyDisplay ?? 'Unavailable'} ({integrity.label})
                </Text>
                <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                  {t('preview.altitude')}:{' '}
                  {fix.altitudeMeters !== null ? `${fix.altitudeMeters.toFixed(1)} m` : 'Unavailable'}
                </Text>
                <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                  Heading: {formatCardinalDirection(fix.compassBearing)}
                </Text>
                <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                  {t('preview.captured')}: {formatCaptureTimestamp(capturedAtMs, timeZone, 'LOCAL_MEDIUM')}
                </Text>
              </>
            ) : null}
          </View>

          {fix ? (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={() => void handleOpenExternalMaps()}
                style={[styles.btn, { backgroundColor: tokens.buttonPrimaryBg }]}
              >
                <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700' }}>
                  {t('locationDetails.openMaps')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void handleShareLocation()}
                style={[styles.btn, { backgroundColor: tokens.buttonSecondaryBg }]}
              >
                <Text style={{ color: tokens.buttonSecondaryText, fontWeight: '700' }}>
                  {t('locationDetails.shareLocation')}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {mode === 'current' && fix ? (
            <View
              style={[
                styles.card,
                { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
              ]}
            >
              <Text style={[styles.kicker, { color: tokens.brandPrimary }]}>
                {t('locationDetails.liveSharingTitle')}
              </Text>
              <Text style={[styles.subVal, { color: tokens.textSecondary }]}>
                {liveStatusMsg ?? t('locationDetails.liveUnavailable')}
              </Text>
              <View style={styles.actionsRow}>
                {([15, 60, 480] as LiveShareDurationMinutes[]).map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => void handleStartLiveShare(mins)}
                    style={[styles.chipBtn, { backgroundColor: tokens.bgElevated }]}
                  >
                    <Text style={{ color: tokens.textPrimary, fontWeight: '600', fontSize: 12 }}>
                      {mins === 15 ? '15m' : mins === 60 ? '1h' : '8h'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    padding: GEOSNAP_SPACING.lg,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 20, fontWeight: '800' },
  closeText: { fontSize: 15, fontWeight: '700' },
  content: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.md },
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  badgeText: { fontSize: 12, fontWeight: '700' },
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: 6,
  },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  primaryVal: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  subVal: { fontSize: 13, lineHeight: 19 },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  btn: {
    flex: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  chipBtn: {
    flex: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
});
