import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Modal,
  NativeModules,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  buildPhotoFilename,
  formatCaptureTimestamp,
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
import { CapturePreviewModal, type PendingCapture } from './CapturePreviewModal';
import { AppIcon } from '../../components/AppIcon';
import {
  GpsWatermarkCard,
  buildWatermarkStampFields,
} from '../../components/GpsWatermarkCard';
import {
  canTriggerCapture,
  isValidCapturedPhotoPath,
  type CaptureLifecycleState,
} from './captureStateMachine';

export function CameraScreen() {
  const cameraRef = useRef<Camera>(null);
  const isFocused = useIsFocused();

  const [lens, setLens] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'off' | 'on' | 'auto'>('auto');
  const [zoom, setZoom] = useState(1);
  const [exposure, setExposure] = useState(0);
  const [gridEnabled, setGridEnabled] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<0 | 3 | 5 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isForeground, setIsForeground] = useState(true);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [captureState, setCaptureState] = useState<CaptureLifecycleState>('IDLE');
  const [shutterFlash, setShutterFlash] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [refreshingGps, setRefreshingGps] = useState(false);
  const [pendingCapture, setPendingCapture] = useState<PendingCapture | null>(null);

  const [camPerm, setCamPerm] = useState<CameraPermissionStatus>(() =>
    cameraPermissionService.getStatus(),
  );
  const [locPerm, setLocPerm] = useState<LocationPermissionStatus>(() =>
    locationPermissionService.getStatus(),
  );
  const [showCamRationale, setShowCamRationale] = useState(false);
  const [showLocRationale, setShowLocRationale] = useState(false);
  const hasPromptedLocRef = useRef(false);

  const { tokens } = useTheme();
  const { t } = useTranslation();
  const device = useCameraDevice(lens);
  const { isTablet, isLandscape } = useResponsiveLayout();

  const integrity = useGeoSnapStore((s) => s.locationIntegrity);
  const fix = useGeoSnapStore((s) => s.currentFix);
  const structuredAddress = useGeoSnapStore((s) => s.currentStructuredAddress);
  const activeTemplateId = useGeoSnapStore((s) => s.activeTemplateId);
  const watermark = useGeoSnapStore((s) => s.watermarkConfigs[s.activeTemplateId]);
  const addPhoto = useGeoSnapStore((s) => s.addPhoto);
  const activeProjectId = useGeoSnapStore((s) => s.activeProjectId);

  useEffect(() => {
    const unsubCam = cameraPermissionService.subscribe((nextCam) => {
      setCamPerm(nextCam);
      if (
        nextCam === 'granted' &&
        !locationPermissionService.isGranted() &&
        !hasPromptedLocRef.current &&
        locationPermissionService.getStatus() === 'undetermined'
      ) {
        hasPromptedLocRef.current = true;
        setShowLocRationale(true);
      }
    });

    const unsubLoc = locationPermissionService.subscribe((nextLoc) => {
      setLocPerm(nextLoc);
      if (nextLoc === 'granted_precise' || nextLoc === 'granted_approximate') {
        void locationService.startActiveUpdates();
      } else {
        void locationService.stopUpdates();
      }
    });

    const unsubFix = locationService.subscribe((snap) => {
      useGeoSnapStore
        .getState()
        .updateGpsFix(
          snap.fix,
          snap.address?.formattedAddress ?? null,
          snap.address?.city ?? null,
          snap.address,
        );
    });

    void cameraPermissionService.refreshStatus().then((status) => {
      if (status !== 'granted' && cameraPermissionService.shouldShowPrePrompt()) {
        setShowCamRationale(true);
      } else if (
        status === 'granted' &&
        locationPermissionService.getStatus() === 'undetermined' &&
        !hasPromptedLocRef.current
      ) {
        hasPromptedLocRef.current = true;
        setShowLocRationale(true);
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
      } else {
        void cameraPermissionService.refreshStatus();
        void locationPermissionService.refreshStatus().then((locStatus) => {
          if (locStatus === 'granted_precise' || locStatus === 'granted_approximate') {
            void locationService.startActiveUpdates();
          }
        });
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

  const handleRefreshGps = async () => {
    if (!locationPermissionService.isGranted()) {
      if (locPerm === 'permanently_denied') {
        void settingsNavigationService.openAppSettings();
      } else {
        setShowLocRationale(true);
      }
      return;
    }
    setRefreshingGps(true);
    try {
      const snap = await locationService.refreshCurrentLocation();
      useGeoSnapStore
        .getState()
        .updateGpsFix(
          snap.fix,
          snap.address?.formattedAddress ?? null,
          snap.address?.city ?? null,
          snap.address,
        );
    } finally {
      setRefreshingGps(false);
    }
  };

  const handleCapture = async () => {
    if (camPerm !== 'granted') {
      setShowCamRationale(true);
      return;
    }
    if (!cameraRef.current || !isCameraReady) {
      Alert.alert('Camera Initializing', 'Please wait a moment for the camera to finish initializing.');
      return;
    }
    if (!canTriggerCapture(captureState, isCameraReady, camPerm === 'granted')) {
      return;
    }

    if (timerSeconds > 0 && countdown === null) {
      for (let s = timerSeconds; s > 0; s--) {
        setCountdown(s);
        await new Promise((r) => setTimeout(r, 1000));
      }
      setCountdown(null);
    }

    setCaptureState('CAPTURING');
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 120);

    try {
      const captureAtMs = Date.now();
      const captureSnap = locationService.getCaptureTimeSnapshot(captureAtMs);

      const photo = await cameraRef.current.takePhoto({
        flash: device?.hasFlash && lens === 'back' ? flash : 'off',
      });

      setCaptureState('PROCESSING');

      if (!isValidCapturedPhotoPath(photo?.path)) {
        throw new Error('Camera returned an invalid or empty photo path.');
      }

      const id = `gs_${captureAtMs}`;
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      let finalPath = photo.path;
      let finalWidth = photo.width;
      let finalHeight = photo.height;

      const mediaNative = NativeModules.GeoSnapMedia as
        | {
            compositeWatermark?: (
              sourcePath: string,
              outputFilename: string,
              headerText: string,
              addressText: string,
              coordsText: string,
              metaText: string,
              isDarkOverlay: boolean,
              opacity: number,
            ) => Promise<{ path: string; width: number; height: number }>;
          }
        | undefined;

      if (mediaNative?.compositeWatermark) {
        const outFilename = buildPhotoFilename(captureAtMs, id, 'wm');
        const stamp = buildWatermarkStampFields({
          fix: captureSnap.fix,
          address: captureSnap.address,
          timestampMs: captureAtMs,
          showCustomTitle: watermark.showCustomTitle,
          customText: watermark.customText,
        });

        const composited = await mediaNative.compositeWatermark(
          photo.path,
          outFilename,
          stamp.headline,
          stamp.addressLine,
          stamp.coordsLine,
          `${stamp.timestampLine}\n${stamp.noteLine}`,
          tokens.scheme === 'dark',
          watermark.opacity,
        );
        finalPath = composited.path;
        finalWidth = composited.width;
        finalHeight = composited.height;
      }

      setCaptureState('PREVIEW');
      setPendingCapture({
        id,
        path: finalPath,
        width: finalWidth,
        height: finalHeight,
        fix: captureSnap.fix,
        integrity: captureSnap.integrity,
        address: captureSnap.address,
        capturedAtMs: captureAtMs,
        timeZone,
        templateId: activeTemplateId,
      });
    } catch (err) {
      setCaptureState('IDLE');
      Alert.alert(
        'Capture Failed',
        err instanceof Error ? err.message : 'Unable to capture photograph. Please try again.',
      );
    }
  };

  const requestCameraFromRationale = async () => {
    setShowCamRationale(false);
    await cameraPermissionService.requestPermission();
  };

  const requestLocationFromRationale = async () => {
    setShowLocRationale(false);
    const status = await locationPermissionService.requestForegroundPermission();
    if (status === 'granted_precise' || status === 'granted_approximate') {
      await locationService.startActiveUpdates();
    }
  };

  const cameraActive = isFocused && isForeground && !pendingCapture && camPerm === 'granted';
  const minZoom = device?.minZoom ?? 1;
  const maxZoom = Math.min(device?.maxZoom ?? 4, 8);
  const effectiveZoom = Math.min(maxZoom, Math.max(minZoom, zoom));
  const minExposure = device?.minExposure ?? -2;
  const maxExposure = device?.maxExposure ?? 2;
  const effectiveExposure = Math.min(maxExposure, Math.max(minExposure, exposure));
  const flashAvailable = Boolean(device?.hasFlash && lens === 'back');

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.layout, isTablet && isLandscape && styles.tabletLandscapeLayout]}>
        <View style={styles.viewfinderContainer}>
          {camPerm === 'granted' && device ? (
            <Camera
              ref={cameraRef}
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={cameraActive}
              photo={true}
              zoom={effectiveZoom}
              exposure={effectiveExposure}
              onInitialized={() => {
                setIsCameraReady(true);
                setCameraError(null);
              }}
              onError={(e) => {
                setIsCameraReady(false);
                setCameraError(e.message || 'Camera hardware error');
              }}
            />
          ) : (
            <View style={[styles.cameraFallback, { backgroundColor: tokens.bgCanvas }]}>
              <Text style={[styles.fallbackTitle, { color: tokens.textPrimary }]}>
                {cameraError
                  ? 'Camera Unavailable'
                  : camPerm === 'permanently_denied'
                    ? t('permission.camera.title')
                    : camPerm === 'denied'
                      ? t('permission.camera.deniedTitle')
                      : t('camera.inactive')}
              </Text>
              <Text style={[styles.fallbackBody, { color: tokens.textSecondary }]}>
                {cameraError
                  ? cameraError
                  : camPerm === 'permanently_denied'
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

          {/* 3x3 Rule-of-Thirds Grid Overlay */}
          {gridEnabled ? (
            <View style={StyleSheet.absoluteFill} pointerEvents="none">
              <View style={[styles.gridLineV, { left: '33.33%' }]} />
              <View style={[styles.gridLineV, { left: '66.66%' }]} />
              <View style={[styles.gridLineH, { top: '33.33%' }]} />
              <View style={[styles.gridLineH, { top: '66.66%' }]} />
            </View>
          ) : null}

          {/* Countdown overlay */}
          {countdown !== null ? (
            <View style={styles.countdownOverlay} pointerEvents="none">
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          ) : null}

          {/* Shutter flash feedback */}
          {shutterFlash ? <View style={styles.shutterFlashOverlay} pointerEvents="none" /> : null}

          {/* Saved confirmation toast after returning from preview */}
          {savedToast ? (
            <View style={[styles.savedToast, { backgroundColor: tokens.statusFresh }]}>
              <AppIcon name="check" color="#101B2D" size={14} />
              <Text style={styles.savedToastText}>Photo saved to Gallery</Text>
            </View>
          ) : null}

          {/* Processing indicator */}
          {(captureState === 'CAPTURING' || captureState === 'PROCESSING') && (
            <View style={[styles.processingBadge, { backgroundColor: tokens.cameraOverlayBg }]}>
              <ActivityIndicator size="small" color={tokens.brandPrimary} />
              <Text style={{ color: tokens.cameraOverlayText, fontSize: 12, fontWeight: '700' }}>
                {t('camera.capturing')}
              </Text>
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

            <View style={styles.topRightRow}>
              <TouchableOpacity
                onPress={() => setGridEnabled((g) => !g)}
                accessibilityRole="button"
                accessibilityLabel="Toggle camera grid"
                style={[styles.compassPill, { backgroundColor: gridEnabled ? tokens.brandPrimary : tokens.cameraOverlayBg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
              >
                <AppIcon name="grid" color={gridEnabled ? '#101B2D' : tokens.cameraOverlayText} size={14} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setTimerSeconds((s) => (s === 0 ? 3 : s === 3 ? 5 : s === 5 ? 10 : 0))
                }
                accessibilityRole="button"
                accessibilityLabel="Cycle capture timer"
                style={[styles.compassPill, { backgroundColor: timerSeconds > 0 ? tokens.brandPrimary : tokens.cameraOverlayBg, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
              >
                <AppIcon name="timer" color={timerSeconds > 0 ? '#101B2D' : tokens.cameraOverlayText} size={14} />
                {timerSeconds > 0 ? (
                  <Text style={[styles.monoText, { color: '#101B2D' }]}>{timerSeconds}s</Text>
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void handleRefreshGps()}
                accessibilityRole="button"
                accessibilityLabel="Refresh GPS location"
                style={[styles.compassPill, { backgroundColor: tokens.cameraOverlayBg, flexDirection: 'row', alignItems: 'center', gap: 5 }]}
              >
                <AppIcon name="refresh" color={tokens.brandPrimary} size={14} />
                <Text style={[styles.monoText, { color: tokens.brandPrimary }]}>
                  {refreshingGps ? 'GPS...' : 'GPS'}
                </Text>
              </TouchableOpacity>
              <View style={[styles.compassPill, { backgroundColor: tokens.cameraOverlayBg }]}>
                <Text style={[styles.monoText, { color: tokens.cameraOverlayText }]}>
                  {formatCardinalDirection(fix?.compassBearing ?? null)}
                </Text>
              </View>
            </View>
          </View>

          {/* Live Watermark Overlay Preview (Reference 2-column GeoSnap Card) */}
          <View style={styles.watermarkOverlay}>
            {(() => {
              const liveStamp = buildWatermarkStampFields({
                fix,
                address: structuredAddress,
                timestampMs: Date.now(),
                showCustomTitle: watermark.showCustomTitle,
                customText: watermark.customText,
              });
              return (
                <GpsWatermarkCard
                  headline={liveStamp.headline}
                  address={liveStamp.addressLine}
                  coords={liveStamp.coordsLine}
                  timestampLine={liveStamp.timestampLine}
                  noteLine={liveStamp.noteLine}
                  opacity={watermark.opacity}
                  isDark={true}
                  showMap={watermark.mapStyle !== 'none'}
                  bearingDeg={fix?.compassBearing ?? null}
                />
              );
            })()}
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
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated, opacity: flashAvailable ? 1 : 0.45 }]}
            disabled={!flashAvailable}
            accessibilityRole="button"
            accessibilityLabel={`Flash mode ${flashAvailable ? flash : 'off'}`}
            onPress={() => setFlash((f) => (f === 'auto' ? 'on' : f === 'on' ? 'off' : 'auto'))}
          >
            <AppIcon
              name={flashAvailable && flash !== 'off' ? 'flash' : 'flash_off'}
              color={flashAvailable && flash === 'on' ? tokens.brandPrimary : tokens.textPrimary}
              size={18}
            />
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {flashAvailable ? flash.toUpperCase() : 'OFF'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated, opacity: maxZoom > minZoom ? 1 : 0.45 }]}
            disabled={maxZoom <= minZoom}
            accessibilityRole="button"
            accessibilityLabel={`Zoom ${effectiveZoom.toFixed(1)}x`}
            onPress={() =>
              setZoom((z) => {
                const next = z + 0.5;
                return next > Math.min(maxZoom, 3) ? minZoom : next;
              })
            }
          >
            <AppIcon name="zoom" color={effectiveZoom > minZoom ? tokens.brandPrimary : tokens.textPrimary} size={18} />
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {effectiveZoom.toFixed(1)}x
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.shutterBtn,
              { borderColor: tokens.textPrimary },
              captureState !== 'IDLE' && styles.shutterBusy,
            ]}
            onPress={() => void handleCapture()}
            accessibilityRole="button"
            accessibilityLabel={t('camera.captureLabel')}
          >
            <View style={[styles.shutterInner, { backgroundColor: tokens.textPrimary }]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            accessibilityRole="button"
            accessibilityLabel={`Exposure ${effectiveExposure >= 0 ? `+${effectiveExposure}` : effectiveExposure}`}
            onPress={() =>
              setExposure((e) => (e >= maxExposure ? minExposure : Math.min(maxExposure, e + 1)))
            }
          >
            <AppIcon name="exposure" color={effectiveExposure !== 0 ? tokens.brandPrimary : tokens.textPrimary} size={18} />
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {effectiveExposure >= 0 ? `+${effectiveExposure}` : effectiveExposure}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: tokens.bgElevated }]}
            accessibilityRole="button"
            accessibilityLabel={t('camera.flip')}
            onPress={() => {
              setIsCameraReady(false);
              setZoom(1);
              setExposure(0);
              setLens((l) => (l === 'back' ? 'front' : 'back'));
            }}
          >
            <AppIcon name="flip" color={tokens.textPrimary} size={18} />
            <Text style={[styles.controlText, { color: tokens.textPrimary }]}>
              {lens === 'back' ? 'Rear' : 'Front'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Capture Preview Modal with SAVE / CANCEL / SHARE */}
      <CapturePreviewModal
        capture={pendingCapture}
        onSaved={(savedUri) => {
          if (!pendingCapture) return;
          addPhoto({
            id: pendingCapture.id,
            watermarkedUri: savedUri,
            originalUri: useGeoSnapStore.getState().preserveOriginal ? pendingCapture.path : null,
            width: pendingCapture.width,
            height: pendingCapture.height,
            fix: pendingCapture.fix,
            locationStatus: pendingCapture.integrity.status,
            addressFormatted: pendingCapture.address?.formattedAddress ?? null,
            city: pendingCapture.address?.city ?? null,
            projectId: activeProjectId,
            templateId: pendingCapture.templateId,
            capturedAtMs: pendingCapture.capturedAtMs,
            locationFixTimestampMs: pendingCapture.fix?.timestampMs ?? null,
            processedTimestampMs: Date.now(),
            savedTimestampMs: Date.now(),
            timeZone: pendingCapture.timeZone,
            deletedAtMs: null,
          });
          setPendingCapture(null);
          setCaptureState('IDLE');
          setSavedToast(true);
          setTimeout(() => setSavedToast(false), 2500);
        }}
        onDiscard={() => {
          setPendingCapture(null);
          setCaptureState('IDLE');
        }}
      />

      {/* Contextual Camera Pre-Permission Rationale */}
      <Modal visible={showCamRationale} transparent animationType="fade">
        <View style={[styles.modalBackdrop, { backgroundColor: tokens.dialogBackdrop }]}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: tokens.dialogBg, borderColor: tokens.borderSubtle },
            ]}
          >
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
          <View
            style={[
              styles.modalCard,
              { backgroundColor: tokens.dialogBg, borderColor: tokens.borderSubtle },
            ]}
          >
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
  shutterFlashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: 72,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowRadius: 12,
  },
  processingBadge: {
    position: 'absolute',
    top: '46%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: GEOSNAP_RADIUS.full,
  },
  topBar: {
    position: 'absolute',
    top: GEOSNAP_SPACING.md,
    left: GEOSNAP_SPACING.md,
    right: GEOSNAP_SPACING.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  topRightRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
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
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  monoText: { fontSize: 12, fontWeight: '700' },
  watermarkOverlay: {
    position: 'absolute',
    bottom: GEOSNAP_SPACING.md,
    left: GEOSNAP_SPACING.sm,
    right: GEOSNAP_SPACING.sm,
  },
  wmKicker: { fontSize: 11, fontWeight: '700' },
  wmAddress: { fontSize: 13, fontWeight: '700' },
  wmCoords: { fontSize: 12, fontWeight: '600' },
  wmTime: { fontSize: 11 },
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
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: GEOSNAP_RADIUS.sm,
    minWidth: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  controlText: { fontSize: 10, fontWeight: '700' },
  savedToast: {
    position: 'absolute',
    top: 64,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: GEOSNAP_RADIUS.full,
    zIndex: 20,
  },
  savedToastText: { color: '#101B2D', fontSize: 12, fontWeight: '800' },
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
