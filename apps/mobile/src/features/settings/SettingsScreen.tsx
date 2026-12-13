import React, { useEffect, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  getLanguageOption,
  type CoordinateFormat,
} from '@geosnap/shared';
import { useGeoSnapStore } from '../../store/useGeoSnapStore';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { LanguageSelectionScreen } from '../onboarding/LanguageSelectionScreen';
import { AppearanceSelectionScreen } from '../onboarding/AppearanceSelectionScreen';
import { onboardingStateManager } from '../../services/OnboardingStateManager';
import { cameraPermissionService } from '../../services/CameraPermissionService';
import { locationPermissionService } from '../../services/LocationPermissionService';
import { settingsNavigationService } from '../../services/SettingsNavigationService';

export function SettingsScreen() {
  const { tokens, preference } = useTheme();
  const { language, isRTL, t } = useTranslation();

  const preserveOriginal = useGeoSnapStore((s) => s.preserveOriginal);
  const setPreserveOriginal = useGeoSnapStore((s) => s.setPreserveOriginal);
  const stripLocationOnExport = useGeoSnapStore((s) => s.stripLocationOnExport);
  const setStripLocationOnExport = useGeoSnapStore((s) => s.setStripLocationOnExport);
  const coordinateFormat = useGeoSnapStore((s) => s.coordinateFormat);
  const setCoordinateFormat = useGeoSnapStore((s) => s.setCoordinateFormat);

  const [camStatus, setCamStatus] = useState(() => cameraPermissionService.getStatus());
  const [locStatus, setLocStatus] = useState(() => locationPermissionService.getStatus());
  const [modalMode, setModalMode] = useState<'none' | 'language' | 'appearance'>('none');

  useEffect(() => {
    const u1 = cameraPermissionService.subscribe(setCamStatus);
    const u2 = locationPermissionService.subscribe(setLocStatus);
    return () => {
      u1();
      u2();
    };
  }, []);

  const formats: CoordinateFormat[] = ['DD', 'DMS', 'UTM'];
  const currentLangOption = getLanguageOption(language);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('settings.title')}
        </Text>

        {/* Appearance & Language Section */}
        <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <Text style={[styles.sectionKicker, { color: tokens.brandPrimary }]}>
            {t('settings.appearanceLanguage')}
          </Text>

          <TouchableOpacity
            onPress={() => setModalMode('language')}
            style={[styles.prefRow, { borderBottomColor: tokens.divider, flexDirection: isRTL ? 'row-reverse' : 'row' }]}
          >
            <Text style={[styles.title, { color: tokens.textPrimary }]}>
              {t('settings.languageLabel')}
            </Text>
            <Text style={[styles.valueText, { color: tokens.brandPrimary }]}>
              {currentLangOption.nativeName}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setModalMode('appearance')}
            style={[styles.prefRow, { borderBottomWidth: 0, flexDirection: isRTL ? 'row-reverse' : 'row' }]}
          >
            <Text style={[styles.title, { color: tokens.textPrimary }]}>
              {t('settings.themeLabel')}
            </Text>
            <Text style={[styles.valueText, { color: tokens.brandPrimary }]}>
              {preference === 'light'
                ? t('appearance.light.title')
                : preference === 'dark'
                  ? t('appearance.dark.title')
                  : t('appearance.system.title')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Storage & Format */}
        <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[styles.title, { color: tokens.textPrimary }]}>
                {t('settings.preserveOriginalTitle')}
              </Text>
              <Text style={[styles.sub, { color: tokens.textSecondary }]}>
                {t('settings.preserveOriginalDesc')}
              </Text>
            </View>
            <Switch value={preserveOriginal} onValueChange={setPreserveOriginal} />
          </View>

          <View style={[styles.row, { flexDirection: isRTL ? 'row-reverse' : 'row', marginTop: 8 }]}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[styles.title, { color: tokens.textPrimary }]}>
                {t('settings.stripLocationTitle')}
              </Text>
              <Text style={[styles.sub, { color: tokens.textSecondary }]}>
                {t('settings.stripLocationDesc')}
              </Text>
            </View>
            <Switch value={stripLocationOnExport} onValueChange={setStripLocationOnExport} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <Text style={[styles.title, { color: tokens.textPrimary }]}>
            {t('settings.coordinateFormat')}
          </Text>
          <View style={styles.segmentRow}>
            {formats.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setCoordinateFormat(f)}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor:
                      coordinateFormat === f ? tokens.buttonPrimaryBg : tokens.bgElevated,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: coordinateFormat === f ? tokens.buttonPrimaryText : tokens.textPrimary },
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Permissions & Tour */}
        <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <Text style={[styles.title, { color: tokens.textPrimary }]}>
            {t('settings.permissionsStatus')}
          </Text>
          <Text style={[styles.sub, { color: tokens.textSecondary }]}>
            {t('settings.cameraStatus')}: {camStatus}
          </Text>
          <Text style={[styles.sub, { color: tokens.textSecondary }]}>
            {t('settings.locationStatus')}: {locStatus}
          </Text>
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => void settingsNavigationService.openAppSettings()}
          >
            <Text style={[styles.linkText, { color: tokens.brandPrimary }]}>
              {t('common.openSettings')}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => onboardingStateManager.replayTour()}
          style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}
        >
          <Text style={[styles.linkText, { color: tokens.brandPrimary }]}>
            {t('settings.replayTour')}
          </Text>
        </TouchableOpacity>

        <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <Text style={[styles.title, { color: tokens.textPrimary }]}>
            {t('settings.privacyTitle')}
          </Text>
          <Text style={[styles.sub, { color: tokens.textSecondary }]}>
            {t('settings.privacyBody')}
          </Text>
        </View>
      </ScrollView>

      <Modal visible={modalMode === 'language'} animationType="slide">
        <LanguageSelectionScreen isSettingsMode onDone={() => setModalMode('none')} />
      </Modal>
      <Modal visible={modalMode === 'appearance'} animationType="slide">
        <AppearanceSelectionScreen isSettingsMode onDone={() => setModalMode('none')} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.md },
  heading: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  sectionKicker: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: 8,
  },
  prefRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  valueText: { fontSize: 14, fontWeight: '700' },
  row: { alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: '700' },
  sub: { fontSize: 13, lineHeight: 18 },
  segmentRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: GEOSNAP_RADIUS.md,
    alignItems: 'center',
  },
  segmentText: { fontWeight: '700', fontSize: 13 },
  linkBtn: { marginTop: 6 },
  linkText: { fontWeight: '700', fontSize: 14 },
});
