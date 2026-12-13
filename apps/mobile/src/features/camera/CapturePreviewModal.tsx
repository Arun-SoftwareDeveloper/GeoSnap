import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  NativeModules,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  buildPhotoFilename,
  formatCaptureTimestamp,
  formatDecimalDegrees,
  type GpsFix,
  type LocationIntegrityResult,
  type WatermarkTemplateId,
} from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import type { ReverseGeocodedAddress } from '../../services/ReverseGeocodingService';
import { formatExifTimestamp } from '../../services/ImageProcessingService';
import { AppIcon } from '../../components/AppIcon';

export interface PendingCapture {
  id: string;
  path: string;
  width: number;
  height: number;
  fix: GpsFix | null;
  integrity: LocationIntegrityResult;
  address: ReverseGeocodedAddress | null;
  capturedAtMs: number;
  timeZone: string;
  templateId: WatermarkTemplateId;
}

interface CapturePreviewModalProps {
  capture: PendingCapture | null;
  onSaved: (savedUri: string) => void;
  onDiscard: () => void;
}

function normalizeImageUri(path: string): string {
  if (path.startsWith('file://') || path.startsWith('content://')) return path;
  return `file://${path}`;
}

export function CapturePreviewModal({
  capture,
  onSaved,
  onDiscard,
}: CapturePreviewModalProps) {
  const { tokens } = useTheme();
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [savedUri, setSavedUri] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [showDetails, setShowDetails] = useState(true);
  const [imageLoadError, setImageLoadError] = useState<string | null>(null);

  if (!capture) return null;

  const handleSave = async () => {
    if (saving || savedUri) return;
    setSaving(true);
    try {
      if (capture.fix && NativeModules.GeoSnapExif?.writeGpsMetadata) {
        await NativeModules.GeoSnapExif.writeGpsMetadata(
          capture.path,
          capture.fix.latitude,
          capture.fix.longitude,
          capture.fix.altitudeMeters,
          capture.fix.compassBearing,
          formatExifTimestamp(capture.capturedAtMs),
        );
      }

      const filename = buildPhotoFilename(capture.capturedAtMs, capture.id, 'geosnap');
      let finalUri = normalizeImageUri(capture.path);
      if (NativeModules.GeoSnapMedia?.saveToDeviceGallery) {
        finalUri = await NativeModules.GeoSnapMedia.saveToDeviceGallery(capture.path, filename);
      }
      setSavedUri(finalUri);
      onSaved(finalUri);
      Alert.alert(t('preview.saved'), 'Photo saved to Pictures/GeoSnap with capture metadata.');
    } catch (e) {
      Alert.alert(
        'Save Failed',
        e instanceof Error ? e.message : 'Unable to save photograph to device storage.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      const target = savedUri ?? capture.path;
      if (NativeModules.GeoSnapMedia?.shareImage) {
        await NativeModules.GeoSnapMedia.shareImage(target, 'Share GeoSnap Photo');
      } else {
        Alert.alert('Share Unavailable', 'Native share module is not available.');
      }
    } catch (e) {
      Alert.alert('Share Failed', e instanceof Error ? e.message : 'Unable to share image.');
    } finally {
      setSharing(false);
    }
  };

  const handleCancel = () => {
    if (savedUri) {
      setSavedUri(null);
      setZoomed(false);
      onDiscard();
      return;
    }
    Alert.alert('Discard Photo?', 'This captured photo has not been saved yet.', [
      { text: 'Keep Editing', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          setSavedUri(null);
          setZoomed(false);
          onDiscard();
        },
      },
    ]);
  };

  const addr = capture.address;
  const subParts = addr
    ? [addr.locality, addr.city, addr.district, addr.state, addr.postalCode, addr.country]
        .filter(Boolean)
        .join(', ')
    : null;

  return (
    <Modal visible={Boolean(capture)} animationType="slide">
      <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
        {/* Capture Success Confirmation Banner */}
        <View
          style={[
            styles.successBanner,
            { backgroundColor: tokens.bgSurface, borderBottomColor: tokens.divider },
          ]}
        >
          <View style={[styles.successDot, { backgroundColor: tokens.statusFresh }]} />
          <Text style={[styles.successText, { color: tokens.textPrimary }]}>
            Photo captured successfully
          </Text>
          <TouchableOpacity onPress={() => setZoomed((z) => !z)} style={styles.bannerToggle}>
            <Text style={{ color: tokens.brandPrimary, fontSize: 12, fontWeight: '700' }}>
              {zoomed ? '1x Fit' : '2x Zoom'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowDetails((d) => !d)} style={styles.bannerToggle}>
            <Text style={{ color: tokens.brandPrimary, fontSize: 12, fontWeight: '700' }}>
              {showDetails ? 'Hide Info' : 'Show Info'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {imageLoadError ? (
            <View style={[styles.errorBox, { backgroundColor: tokens.bgSurface, borderColor: tokens.statusUnavailable }]}>
              <Text style={{ color: tokens.statusUnavailable, fontWeight: '700' }}>
                Image loading failed
              </Text>
              <Text style={{ color: tokens.textSecondary, fontSize: 12, marginTop: 4 }}>
                {imageLoadError}
              </Text>
            </View>
          ) : (
            <TouchableOpacity activeOpacity={0.95} onPress={() => setZoomed((z) => !z)}>
              <Image
                source={{ uri: normalizeImageUri(capture.path) }}
                style={[styles.previewImage, zoomed && styles.previewImageZoomed]}
                resizeMode={zoomed ? 'cover' : 'contain'}
                onError={(e) => setImageLoadError(e.nativeEvent.error || 'Unable to load captured image.')}
              />
            </TouchableOpacity>
          )}

          {showDetails ? (
            <View
              style={[
                styles.metaCard,
                { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
              ]}
            >
              <Text style={[styles.sectionLabel, { color: tokens.brandPrimary }]}>
                {t('preview.locationHeading')}
              </Text>
              <Text style={[styles.addressPrimary, { color: tokens.textPrimary }]}>
                {addr?.formattedAddress ?? t('preview.addressUnavailable')}
              </Text>
              {subParts ? (
                <Text style={[styles.addressSub, { color: tokens.textSecondary }]}>{subParts}</Text>
              ) : null}

              <View style={[styles.divider, { backgroundColor: tokens.divider }]} />

              <Text style={[styles.sectionLabel, { color: tokens.brandPrimary }]}>
                {t('preview.gpsHeading')}
              </Text>
              <Text style={[styles.techLine, { color: tokens.textPrimary }]}>
                {capture.fix
                  ? `Lat: ${capture.fix.latitude.toFixed(6)}  |  Lon: ${capture.fix.longitude.toFixed(6)}`
                  : t('camera.coordsUnavailable')}
              </Text>
              {capture.fix ? (
                <Text style={[styles.techSub, { color: tokens.textSecondary }]}>
                  {formatDecimalDegrees(capture.fix.latitude, capture.fix.longitude)}
                </Text>
              ) : null}
              <Text style={[styles.techSub, { color: tokens.textSecondary }]}>
                {t('preview.accuracy')}: {capture.integrity.accuracyDisplay ?? 'Unavailable'} ({capture.integrity.label})
              </Text>
              <Text style={[styles.techSub, { color: tokens.textSecondary }]}>
                {t('preview.altitude')}:{' '}
                {capture.fix?.altitudeMeters !== null && capture.fix?.altitudeMeters !== undefined
                  ? `${capture.fix.altitudeMeters.toFixed(1)} m`
                  : 'Unavailable'}
              </Text>
              <Text style={[styles.techSub, { color: tokens.textSecondary }]}>
                {t('preview.captured')}: {formatCaptureTimestamp(capture.capturedAtMs, capture.timeZone, 'LOCAL_MEDIUM')} ({capture.timeZone})
              </Text>
              <Text style={[styles.techSub, { color: tokens.textSecondary }]}>
                Template: {capture.templateId} &bull; {capture.width}x{capture.height}
              </Text>
            </View>
          ) : null}
        </ScrollView>

        {/* SAVE / CANCEL / SHARE Action Bar */}
        <View
          style={[
            styles.actionsBar,
            { backgroundColor: tokens.bgSurface, borderTopColor: tokens.divider },
          ]}
        >
          <TouchableOpacity
            onPress={handleCancel}
            style={[styles.actionBtn, { backgroundColor: tokens.buttonSecondaryBg, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}
          >
            <AppIcon name="close" color={tokens.buttonSecondaryText} size={16} />
            <Text style={[styles.actionText, { color: tokens.buttonSecondaryText }]}>
              {savedUri ? t('preview.done') : t('preview.cancel')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => void handleSave()}
            disabled={saving || Boolean(savedUri) || Boolean(imageLoadError)}
            style={[
              styles.actionBtn,
              {
                backgroundColor: savedUri ? tokens.statusFresh : tokens.buttonPrimaryBg,
                opacity: saving || Boolean(imageLoadError) ? 0.55 : 1,
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              },
            ]}
          >
            <AppIcon name={savedUri ? 'check' : 'save'} color={tokens.buttonPrimaryText} size={16} />
            <Text style={[styles.actionText, { color: tokens.buttonPrimaryText }]}>
              {savedUri ? t('preview.saved') : saving ? t('preview.saving') : t('preview.save')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => void handleShare()}
            disabled={sharing || Boolean(imageLoadError)}
            style={[styles.actionBtn, { backgroundColor: tokens.bgElevated, flexDirection: 'row', justifyContent: 'center', gap: 6 }]}
          >
            <AppIcon name="share" color={tokens.textPrimary} size={16} />
            <Text style={[styles.actionText, { color: tokens.textPrimary }]}>
              {sharing ? t('preview.sharing') : t('preview.share')}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: GEOSNAP_SPACING.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  successDot: { width: 8, height: 8, borderRadius: 4 },
  successText: { flex: 1, fontSize: 13, fontWeight: '700' },
  bannerToggle: { paddingHorizontal: 8, paddingVertical: 4 },
  scrollContent: { padding: GEOSNAP_SPACING.md, gap: GEOSNAP_SPACING.md },
  previewImage: {
    width: '100%',
    height: 380,
    borderRadius: GEOSNAP_RADIUS.lg,
    backgroundColor: '#000',
  },
  previewImageZoomed: { height: 520 },
  errorBox: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.xl,
    alignItems: 'center',
  },
  metaCard: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: 6,
  },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  addressPrimary: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  addressSub: { fontSize: 12, lineHeight: 17 },
  divider: { height: 1, marginVertical: 8 },
  techLine: { fontSize: 13, fontWeight: '700' },
  techSub: { fontSize: 12, lineHeight: 17 },
  actionsBar: {
    borderTopWidth: 1,
    padding: GEOSNAP_SPACING.md,
    flexDirection: 'row',
    gap: GEOSNAP_SPACING.sm,
  },
  actionBtn: {
    flex: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  actionText: { fontSize: 14, fontWeight: '800' },
});
