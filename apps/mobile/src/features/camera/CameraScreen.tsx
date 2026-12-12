import React, { useEffect, useRef, useState } from 'react';
import { AppState, Modal, NativeModules, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  buildPhotoFilename,
  formatCardinalDirection,
  formatDecimalDegrees,
} from '@geosnap/shared';
import { useGeoSnapStore } from '../../store/useGeoSnapStore';
import { useResponsiveLayout } from '../../theme/responsive';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import {
  cameraPermissionService,
  type CameraPermissionStatus,
} from '../../services/CameraPermissionService';
import {
  locationPermissionService,
  type LocationPermissionStatus,
} from '../../services/LocationPermissionService';
import { settingsNavigationService } from '../../services/SettingsNavigationService';
import { locationService } from '../../services/LocationService';
import { formatExifTimestamp } from '../../services/ImageProcessingService';

export function CameraScreen() {
  const cameraRef = useRef<Camera>(null);
  const [lens, setLens] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('auto');
  const [zoom, setZoom] = useState(1);
  const [exposure, setExposure] = useState(0);
  const [isForeground, setIsForeground] = useState(true);
  const [capturing, setCapturing] = useState(false);

  const [camPerm, setCamPerm] = useState<CameraPermissionStatus>(() =>
    cameraPermissionService.getStatus(),
  );
  const [locPerm, setLocPerm] = useState<LocationPermissionStatus>(() =>
    locationPermissionService.getStatus(),
  );
  const [showCamRationale, setShowCamRationale] = useState(false);
  const [showLocRationale, setShowLocRationale] = useState(false);

  const { tokens } = useTheme();
  const { t } = useTranslation();
  const device = useCameraDevice(lens);
  const { isTablet, isLandscape } = useResponsiveLayout();

  const integrity = useGeoSnapStore((s) => s.locationIntegrity);
  const fix = useGeoSnapStore((s) => s.currentFix);
  const activeTemplateId = useGeoSnapStore((s) => s.activeTemplateId);
  const watermark = useGeoSnapStore((s) => s.watermarkConfigs[s.activeTemplateId]);
  const addPhoto = useGeoSnapStore((s) => s.addPhoto);
  const activeProjectId = useGeoSnapStore((s) => s.activeProjectId);

  useEffect(() => {
    const unsubCam = cameraPermissionService.subscribe(setCamPerm);
    const unsubLoc = locationPermissionService.subscribe((nextLoc) => {
      setLocPerm(nextLoc);
      if (nextLoc === 'granted_precise' || nextLoc === 'granted_approximate') {
        void locationService.startActiveUpdates();
      } else {
        void locationService.stopUpdates();
      }
    });
    const unsubFix = locationService.subscribe((snap) => {
      useGeoSnapStore.getState().updateGpsFix(snap.fix);
    });

    void cameraPermissionService.refreshStatus().then((status) => {
      if (status !== 'granted' && cameraPermissionService.shouldShowPrePrompt()) {
        setShowCamRationale(true);
      }
    });
    void locationPermissionService.refreshStatus().then((locStatus) => {
      if (locStatus === 'granted_precise' || locStatus === 'granted_approximate') {
        void locationService.startActiveUpdates();
      }
    });

    const sub = AppState.addEventListener('change', (state) => {
      const active = state === 'active';
      setIsForeground(active);
      if (!active) {
        void locationService.stopUpdates();
      } else if (locationPermissionService.isGranted()) {
        void locationService.startActiveUpdates();
      }
    });
    return () => {
      unsubCam();
      unsubLoc();
      unsubFix();
      sub.remove();
      void locationService.stopUpdates();
    };
  }, []);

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

  const handleCapture = async () => {
    if (!cameraRef.current || capturing || camPerm !== 'granted') return;
    setCapturing(true);
    try {
      const captureAtMs = Date.now();
      const captureSnap = locationService.getCaptureTimeSnapshot(captureAtMs);
      const photo = await cameraRef.current.takePhoto({
        flash: lens === 'back' ? flash : 'off',
      });
      const processedAtMs = Date.now();
      const id = `gs_${captureAtMs}`;

      if (captureSnap.fix && NativeModules.GeoSnapExif?.writeGpsMetadata) {
        await NativeModules.GeoSnapExif.writeGpsMetadata(
          photo.path,
          captureSnap.fix.latitude,
          captureSnap.fix.longitude,
          captureSnap.fix.altitudeMeters,
          captureSnap.fix.compassBearing,
          formatExifTimestamp(captureAtMs),
        );
      }

      const savedAtMs = Date.now();
      addPhoto({
        id,
        watermarkedUri: photo.path,
        originalUri: useGeoSnapStore.getState().preserveOriginal ? photo.path : null,
        width: photo.width,
        height: photo.height,
        fix: captureSnap.fix,
        locationStatus: captureSnap.integrity.status,
        addressFormatted: null,
        city: null,
        projectId: activeProjectId,
        templateId: activeTemplateId,
        capturedAtMs: captureAtMs,
        locationFixTimestampMs: captureSnap.fix?.timestampMs ?? null,
        processedTimestampMs: processedAtMs,
        savedTimestampMs: savedAtMs,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        deletedAtMs: null,
      });
      void buildPhotoFilename(captureAtMs, id);
    } finally {
      setCapturing(false);
    }
  };

  const requestCameraFromRationale = async () => {
    setShowCamRationale(false);
    await cameraPermissionService.requestPermission();
  };

  const requestLocationFromRationale = async () => {
    setShowLocRationale(false);
    await locationPermissionService.requestForegroundPermission();
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.layout, isTablet && isLandscape && styles.tabletLandscapeLayout]}>
        <View style={styles.viewfinderContainer}>
          {camPerm === 'granted' && device && isForeground ? (
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={isForeground}
              photo={true}
              zoom={zoom}
              exposure={exposure}
            />
          ) : (
            <View style={[styles.cameraFallback, { backgroundColor: tokens.bgCanvas }]}>
              <Text style={[styles.fallbackTitle, { color: tokens.textPrimary }]}>
                {camPerm === 'permanently_denied'
                  ? t('permission.camera.title')
                  : camPerm === 'denied'
                    ? t('permission.camera.deniedTitle')
                    : t('camera.inactive')}
              </Text>
              <Text style={[styles.fallbackBody, { color: tokens.textSecondary }]}>
                {camPerm === 'permanently_denied'
                  ? t('permission.camera.permanentBody')
                  : t('permission.camera.deniedBody')}
              </Text>
              {camPerm !== 'granted' && (
                <TouchableOpacity
                  onPress={() => {
                    if (cameraPermissionService.requiresSettingsRecovery()) {
                      void settingsNavigationService.openAppSettings();
                    } else {
                      setShowCamRationale(true);
                    }
                  }}
                  style={[styles.fallbackBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
                >
                  <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700' }}>
                    {cameraPermissionService.requiresSettingsRecovery()
                      ? t('common.openSettings')
                      : t('common.retry')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Top Telemetry Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                if (locPerm === 'permanently_denied') {
                  void settingsNavigationService.openAppSettings();
                } else if (locPerm !== 'granted_precise' && locPerm !== 'granted_approximate') {
                  setShowLocRationale(true);
                }
              }}
              style={[
                styles.statusPill,
                { borderColor: statusColor, backgroundColor: tokens.cameraOverlayBg },
              ]}
            >
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: tokens.cameraOverlayText }]}>
                {statusLabel}
                {integrity.accuracyDisplay ? ` (${integrity.accuracyDisplay})` : ''}
              </Text>
            </TouchableOpacity>

            <View style={[styles.compassPill, { backgroundColor: tokens.cameraOverlayBg }]}>
              <Text style={[styles.monoText, { color: tokens.cameraOverlayText }]}>
                {formatCardinalDirection(fix?.compassBearing ?? null)}
              </Text>
            </View>
          </View>

          {/* Live Watermark Overlay Preview */}
          <View
            style={[
              styles.watermarkOverlay,
              { opacity: watermark.opacity, backgroundColor: tokens.cameraOverlayBg },
            ]}
          >
            {watermark.customText ? (
              <Text style={[styles.wmKicker, { color: tokens.brandPrimary }]}>
                {watermark.customText}
              </Text>
            ) : null}
            <Text style={[styles.wmCoords, { color: tokens.cameraOverlayText }]}>
              {fix ? formatDecimalDegrees(fix.latitude, fix.longitude) : t('camera.coordsUnavailable')}
            </Text>
          </View>
        </View>

        {/* Adaptive Controls Deck */}
        <View
          style={[
            styles.controlsDeck,
            { backgroundColor: tokens.bgSurface, borderTopColor: tokens.borderSubtle },
            isTablet && isLandscape && styles.tabletRail,
          ]}
        >
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            onPress={() => setFlash((f) => (f === 'auto' ? 'on' : f === 'on' ? 'off' : 'auto'))}
          >
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {t('camera.flash', { mode: flash.toUpperCase() })}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            onPress={() => setZoom((z) => (z >= 2 ? 1 : z + 0.5))}
          >
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {zoom.toFixed(1)}x
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.shutterBtn,
              { borderColor: tokens.textPrimary },
              (capturing || camPerm !== 'granted') && styles.shutterBusy,
            ]}
            onPress={handleCapture}
            accessibilityLabel={t('camera.captureLabel')}
          >
            <View style={[styles.shutterInner, { backgroundColor: tokens.textPrimary }]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            onPress={() => setExposure((e) => (e >= 1 ? -1 : e + 1))}
          >
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              EV {exposure >= 0 ? `+${exposure}` : exposure}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            onPress={() => setLens((l) => (l === 'back' ? 'front' : 'back'))}
          >
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {t('camera.flip')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Contextual Camera Pre-Permission Rationale */}
      <Modal visible={showCamRationale} transparent animationType="fade">
        <View style={[styles.modalBackdrop, { backgroundColor: tokens.dialogBackdrop }]}>
          <View style={[styles.modalCard, { backgroundColor: tokens.dialogBg, borderColor: tokens.borderSubtle }]}>
            <Text style={[styles.modalTitle, { color: tokens.textPrimary }]}>
              {t('permission.camera.title')}
            </Text>
            <Text style={[styles.modalBody, { color: tokens.textSecondary }]}>
              {t('permission.camera.why')}
            </Text>
            <Text style={[styles.modalBody, { color: tokens.textSecondary }]}>
              {t('permission.camera.unlocks')}
            </Text>
            <TouchableOpacity
              onPress={() => void requestCameraFromRationale()}
              style={[styles.modalPrimary, { backgroundColor: tokens.buttonPrimaryBg }]}
            >
              <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700' }}>
                {t('permission.camera.allow')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                cameraPermissionService.markPrePromptShown();
                setShowCamRationale(false);
              }}
              style={[styles.modalSecondary, { backgroundColor: tokens.buttonSecondaryBg }]}
            >
              <Text style={{ color: tokens.buttonSecondaryText, fontWeight: '600' }}>
                {t('common.cancel')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Contextual Location Pre-Permission Rationale */}
      <Modal visible={showLocRationale} transparent animationType="fade">
        <View style={[styles.modalBackdrop, { backgroundColor: tokens.dialogBackdrop }]}>
          <View style={[styles.modalCard, { backgroundColor: tokens.dialogBg, borderColor: tokens.borderSubtle }]}>
            <Text style={[styles.modalTitle, { color: tokens.textPrimary }]}>
              {t('permission.location.title')}
            </Text>
            <Text style={[styles.modalBody, { color: tokens.textSecondary }]}>
              {t('permission.location.why')}
            </Text>
            <Text style={[styles.modalBody, { color: tokens.textSecondary }]}>
              {t('permission.location.precisionNote')}
            </Text>
            <TouchableOpacity
              onPress={() => void requestLocationFromRationale()}
              style={[styles.modalPrimary, { backgroundColor: tokens.buttonPrimaryBg }]}
            >
              <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700' }}>
                {t('permission.location.allow')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowLocRationale(false)}
              style={[styles.modalSecondary, { backgroundColor: tokens.buttonSecondaryBg }]}
            >
              <Text style={{ color: tokens.buttonSecondaryText, fontWeight: '600' }}>
                {t('permission.location.continueWithout')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  layout: { flex: 1, flexDirection: 'column' },
  tabletLandscapeLayout: { flexDirection: 'row' },
  viewfinderContainer: { flex: 1, position: 'relative' },
  cameraFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  fallbackTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  fallbackBody: { fontSize: 14, textAlign: 'center', maxWidth: 360, lineHeight: 20 },
  fallbackBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: GEOSNAP_RADIUS.md, marginTop: 8 },
  topBar: {
    position: 'absolute',
    top: GEOSNAP_SPACING.md,
    left: GEOSNAP_SPACING.md,
    right: GEOSNAP_SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '600' },
  compassPill: {
    borderRadius: GEOSNAP_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  monoText: { fontSize: 12, fontWeight: '600' },
  watermarkOverlay: {
    position: 'absolute',
    bottom: GEOSNAP_SPACING.md,
    left: GEOSNAP_SPACING.md,
    right: GEOSNAP_SPACING.md,
    borderRadius: GEOSNAP_RADIUS.md,
    padding: GEOSNAP_SPACING.md,
  },
  wmKicker: { fontSize: 11, fontWeight: '700' },
  wmCoords: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  controlsDeck: {
    borderTopWidth: 1,
    paddingVertical: GEOSNAP_SPACING.md,
    paddingHorizontal: GEOSNAP_SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabletRail: {
    flexDirection: 'column',
    width: 120,
    paddingVertical: GEOSNAP_SPACING.xl,
  },
  controlBtn: {
    padding: 10,
    borderRadius: GEOSNAP_RADIUS.sm,
    minWidth: 56,
    alignItems: 'center',
  },
  controlText: { fontSize: 12, fontWeight: '600' },
  shutterBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterBusy: { opacity: 0.45 },
  shutterInner: { width: 56, height: 56, borderRadius: 28 },
  modalBackdrop: { flex: 1, justifyContent: 'center', padding: 24 },
  modalCard: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.xl,
    padding: 24,
    gap: 12,
    maxWidth: 460,
    alignSelf: 'center',
    width: '100%',
  },
  modalTitle: { fontSize: 20, fontWeight: '800' },
  modalBody: { fontSize: 14, lineHeight: 20 },
  modalPrimary: { borderRadius: GEOSNAP_RADIUS.md, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  modalSecondary: { borderRadius: GEOSNAP_RADIUS.md, paddingVertical: 13, alignItems: 'center' },
});
