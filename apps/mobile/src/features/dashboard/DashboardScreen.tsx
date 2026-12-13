import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING, formatCaptureTimestamp } from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { useGeoSnapStore } from '../../store/useGeoSnapStore';
import { useResponsiveLayout } from '../../theme/responsive';
import { GeoButton } from '../../components/GeoButton';
import { GeoCard } from '../../components/GeoCard';
import { GpsStatusPill } from '../../components/GpsStatusPill';
import { LocationDetailsScreen } from '../location/LocationDetailsScreen';

interface DashboardScreenProps {
  onOpenCamera: () => void;
  onOpenGallery: () => void;
  onOpenTemplates: () => void;
  onOpenSettings: () => void;
}

export function DashboardScreen({
  onOpenCamera,
  onOpenGallery,
  onOpenTemplates,
  onOpenSettings,
}: DashboardScreenProps) {
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();
  const { isTablet } = useResponsiveLayout();

  const [showLocationDetails, setShowLocationDetails] = useState(false);

  const integrity = useGeoSnapStore((s) => s.locationIntegrity);
  const currentFix = useGeoSnapStore((s) => s.currentFix);
  const currentStructuredAddress = useGeoSnapStore((s) => s.currentStructuredAddress);
  const photos = useGeoSnapStore((s) => s.photos);
  const projects = useGeoSnapStore((s) => s.projects);

  const recentPhotos = photos.filter((p) => p.deletedAtMs === null).slice(0, 4);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View>
            <Text style={[styles.brand, { color: tokens.textPrimary }]}>{t('brand.name')}</Text>
            <Text style={[styles.tagline, { color: tokens.textSecondary }]}>{t('brand.tagline')}</Text>
          </View>
          <GpsStatusPill integrity={integrity} onPress={() => setShowLocationDetails(true)} />
        </View>

        {/* Primary Photography Hero */}
        <GeoCard
          style={{
            backgroundColor: tokens.bgSurface,
            borderColor: tokens.brandPrimary,
            gap: GEOSNAP_SPACING.md,
          }}
        >
          <Text style={[styles.heroTitle, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('nav.camera')}
          </Text>
          <Text style={[styles.heroDesc, { color: tokens.textSecondary, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('tour.slide2.body')}
          </Text>
          <GeoButton label={t('nav.camera')} onPress={onOpenCamera} />
        </GeoCard>

        {/* Tablet Two-Column / Mobile Stacked Quick Access */}
        <View style={[styles.grid, isTablet && styles.tabletGrid]}>
          <GeoCard style={styles.gridItem}>
            <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
              {t('gallery.title', { count: photos.filter((p) => p.deletedAtMs === null).length })}
            </Text>
            {recentPhotos.length === 0 ? (
              <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                {t('gallery.empty')}
              </Text>
            ) : (
              recentPhotos.map((p) => (
                <Text key={p.id} style={[styles.recentItem, { color: tokens.textSecondary }]}>
                  &bull; {formatCaptureTimestamp(p.capturedAtMs, p.timeZone)} ({p.locationStatus})
                </Text>
              ))
            )}
            <GeoButton
              label={t('nav.gallery')}
              variant="secondary"
              onPress={onOpenGallery}
              style={{ marginTop: GEOSNAP_SPACING.sm }}
            />
          </GeoCard>

          <GeoCard style={styles.gridItem}>
            <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
              {t('nav.templates')} &amp; {t('nav.settings')}
            </Text>
            <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
              Projects: {projects.length}
            </Text>
            <View style={styles.actionsRow}>
              <GeoButton
                label={t('nav.templates')}
                variant="secondary"
                onPress={onOpenTemplates}
                style={{ flex: 1 }}
              />
              <GeoButton
                label={t('nav.settings')}
                variant="secondary"
                onPress={onOpenSettings}
                style={{ flex: 1 }}
              />
            </View>
          </GeoCard>
        </View>
      </ScrollView>
      <LocationDetailsScreen
        visible={showLocationDetails}
        mode="current"
        fix={currentFix}
        integrity={integrity}
        address={currentStructuredAddress}
        capturedAtMs={currentFix?.timestampMs ?? Date.now()}
        timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'}
        onClose={() => setShowLocationDetails(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.lg },
  headerRow: { justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  brand: { fontSize: 26, fontWeight: '800' },
  tagline: { fontSize: 13, marginTop: 2 },
  heroTitle: { fontSize: 20, fontWeight: '800' },
  heroDesc: { fontSize: 14, lineHeight: 20 },
  grid: { gap: GEOSNAP_SPACING.md },
  tabletGrid: { flexDirection: 'row' },
  gridItem: { flex: 1, gap: 8, borderRadius: GEOSNAP_RADIUS.lg },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardSub: { fontSize: 13, lineHeight: 19 },
  recentItem: { fontSize: 12 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: GEOSNAP_SPACING.sm },
});
