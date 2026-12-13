import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BUILTIN_WATERMARK_TEMPLATES,
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  formatCaptureTimestamp,
  formatDecimalDegrees,
  type WatermarkTemplateId,
} from '@geosnap/shared';
import { useGeoSnapStore } from '../../store/useGeoSnapStore';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';

export function WatermarkDesignerScreen() {
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();

  const activeId = useGeoSnapStore((s) => s.activeTemplateId);
  const config = useGeoSnapStore((s) => s.watermarkConfigs[s.activeTemplateId]);
  const currentFix = useGeoSnapStore((s) => s.currentFix);
  const currentStructuredAddress = useGeoSnapStore((s) => s.currentStructuredAddress);
  const setActiveTemplate = useGeoSnapStore((s) => s.setActiveTemplate);
  const updateActiveWatermark = useGeoSnapStore((s) => s.updateActiveWatermark);

  const templateIds = Object.keys(BUILTIN_WATERMARK_TEMPLATES) as WatermarkTemplateId[];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('watermark.title')}
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {templateIds.map((id) => {
            const active = activeId === id;
            return (
              <TouchableOpacity
                key={id}
                onPress={() => setActiveTemplate(id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? tokens.buttonPrimaryBg : tokens.cardBg,
                    borderColor: active ? tokens.buttonPrimaryBg : tokens.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? tokens.buttonPrimaryText : tokens.textSecondary },
                  ]}
                >
                  {BUILTIN_WATERMARK_TEMPLATES[id].name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Live Stamp Preview Card */}
        <View
          style={[
            styles.previewCard,
            {
              backgroundColor: tokens.cameraOverlayBg,
              borderColor: tokens.brandPrimary,
              opacity: config.opacity,
            },
          ]}
        >
          <Text style={[styles.previewBadge, { color: tokens.brandPrimary }]}>
            LIVE STAMP PREVIEW &bull; {config.name.toUpperCase()}
          </Text>
          {config.customText ? (
            <Text style={[styles.previewTitle, { color: tokens.brandPrimary }]}>
              {config.customText}
            </Text>
          ) : null}
          {config.companyName ? (
            <Text style={[styles.previewCompany, { color: tokens.cameraOverlayText }]}>
              {config.companyName}
            </Text>
          ) : null}
          {config.showAddress ? (
            <Text style={[styles.previewAddress, { color: tokens.cameraOverlayText }]}>
              {currentStructuredAddress?.formattedAddress ??
                'Sample: Your street address will appear here when GPS is active'}
            </Text>
          ) : null}
          {config.showCoordinates ? (
            <Text style={[styles.previewTech, { color: tokens.cameraOverlayText }]}>
              {currentFix
                ? formatDecimalDegrees(currentFix.latitude, currentFix.longitude)
                : 'GPS coordinates appear here when location is enabled'}
            </Text>
          ) : null}
          <Text style={[styles.previewMeta, { color: tokens.textSecondary }]}>
            {[
              config.showAccuracy
                ? currentFix?.accuracyMeters !== null && currentFix?.accuracyMeters !== undefined
                  ? `Accuracy ±${Math.round(currentFix.accuracyMeters)}m`
                  : 'Accuracy ±m'
                : null,
              config.showAltitude ? 'Altitude m' : null,
              config.showCompass ? 'Compass' : null,
              formatCaptureTimestamp(
                Date.now(),
                Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
                'LOCAL_MEDIUM',
              ),
            ]
              .filter(Boolean)
              .join(' • ')}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <Text style={[styles.label, { color: tokens.textSecondary }]}>
            {t('watermark.customHeader')}
          </Text>
          <TextInput
            value={config.customText}
            onChangeText={(customText) => updateActiveWatermark({ customText })}
            placeholder={t('watermark.customHeaderPlaceholder')}
            placeholderTextColor={tokens.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: tokens.bgCanvas,
                color: tokens.textPrimary,
                borderColor: tokens.borderSubtle,
              },
            ]}
          />

          <Text style={[styles.label, { color: tokens.textSecondary }]}>
            {t('watermark.companyName')}
          </Text>
          <TextInput
            value={config.companyName}
            onChangeText={(companyName) => updateActiveWatermark({ companyName })}
            placeholder={t('watermark.companyPlaceholder')}
            placeholderTextColor={tokens.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: tokens.bgCanvas,
                color: tokens.textPrimary,
                borderColor: tokens.borderSubtle,
              },
            ]}
          />
        </View>

        <View style={[styles.section, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
          <ToggleRow
            label={t('watermark.showCoordinates')}
            textColor={tokens.textPrimary}
            value={config.showCoordinates}
            onValueChange={(showCoordinates) => updateActiveWatermark({ showCoordinates })}
          />
          <ToggleRow
            label={t('watermark.showAddress')}
            textColor={tokens.textPrimary}
            value={config.showAddress}
            onValueChange={(showAddress) => updateActiveWatermark({ showAddress })}
          />
          <ToggleRow
            label={t('watermark.showAltitude')}
            textColor={tokens.textPrimary}
            value={config.showAltitude}
            onValueChange={(showAltitude) => updateActiveWatermark({ showAltitude })}
          />
          <ToggleRow
            label={t('watermark.showCompass')}
            textColor={tokens.textPrimary}
            value={config.showCompass}
            onValueChange={(showCompass) => updateActiveWatermark({ showCompass })}
          />
          <ToggleRow
            label={t('watermark.showAccuracy')}
            textColor={tokens.textPrimary}
            value={config.showAccuracy}
            onValueChange={(showAccuracy) => updateActiveWatermark({ showAccuracy })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({
  label,
  textColor,
  value,
  onValueChange,
}: {
  label: string;
  textColor: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={[styles.toggleLabel, { color: textColor }]}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.lg },
  heading: { fontSize: 22, fontWeight: '800' },
  chipRow: { flexDirection: 'row' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: GEOSNAP_RADIUS.full,
    marginRight: 8,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  previewCard: {
    borderWidth: 1.5,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: 5,
  },
  previewBadge: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  previewTitle: { fontSize: 13, fontWeight: '800' },
  previewCompany: { fontSize: 13, fontWeight: '700' },
  previewAddress: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  previewTech: { fontSize: 12, fontWeight: '600' },
  previewMeta: { fontSize: 11, marginTop: 2 },
  section: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: GEOSNAP_SPACING.md,
  },
  label: { fontSize: 12, fontWeight: '600' },
  input: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toggleLabel: { fontSize: 14, flex: 1, paddingRight: 12 },
});
