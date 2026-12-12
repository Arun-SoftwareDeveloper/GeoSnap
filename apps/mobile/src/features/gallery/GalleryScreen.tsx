import React, { useMemo, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING, formatCaptureTimestamp } from '@geosnap/shared';
import { useGeoSnapStore, type CapturedPhotoRecord } from '../../store/useGeoSnapStore';
import { useResponsiveLayout } from '../../theme/responsive';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';

export function GalleryScreen() {
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();

  const photos = useGeoSnapStore((s) => s.photos);
  const softDeletePhoto = useGeoSnapStore((s) => s.softDeletePhoto);
  const restorePhoto = useGeoSnapStore((s) => s.restorePhoto);
  const [showDeleted, setShowDeleted] = useState(false);
  const [selected, setSelected] = useState<CapturedPhotoRecord | null>(null);
  const { isTablet } = useResponsiveLayout();

  const visiblePhotos = useMemo(
    () => photos.filter((p) => (showDeleted ? p.deletedAtMs !== null : p.deletedAtMs === null)),
    [photos, showDeleted],
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.heading, { color: tokens.textPrimary }]}>
          {t('gallery.title', { count: visiblePhotos.length })}
        </Text>
        <TouchableOpacity
          onPress={() => setShowDeleted((v) => !v)}
          style={[styles.filterBtn, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}
        >
          <Text style={[styles.filterText, { color: tokens.brandPrimary }]}>
            {showDeleted ? t('gallery.showActive') : t('gallery.trash')}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.body, isTablet && styles.tabletSplit]}>
        <FlatList
          data={visiblePhotos}
          keyExtractor={(item) => item.id}
          style={styles.list}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: tokens.textSecondary }]}>
              {t('gallery.empty')}
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}
              onPress={() => setSelected(item)}
            >
              <View>
                <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
                  {formatCaptureTimestamp(item.capturedAtMs, item.timeZone)}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {item.locationStatus} &bull; {item.width}x{item.height}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  item.deletedAtMs ? restorePhoto(item.id) : softDeletePhoto(item.id)
                }
              >
                <Text style={[styles.actionText, { color: tokens.brandPrimary }]}>
                  {item.deletedAtMs ? t('common.restore') : t('common.delete')}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />

        {isTablet && (
          <View style={[styles.inspector, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder }]}>
            {selected ? (
              <>
                <Text style={[styles.inspectorTitle, { color: tokens.textPrimary }]}>
                  {t('gallery.inspectorTitle')}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>ID: {selected.id}</Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.locationStatus}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.templateId}
                </Text>
              </>
            ) : (
              <Text style={[styles.empty, { color: tokens.textSecondary }]}>
                {t('gallery.selectPrompt')}
              </Text>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    padding: GEOSNAP_SPACING.lg,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: { fontSize: 22, fontWeight: '800' },
  filterBtn: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: GEOSNAP_RADIUS.md,
  },
  filterText: { fontWeight: '600', fontSize: 13 },
  body: { flex: 1 },
  tabletSplit: { flexDirection: 'row' },
  list: { flex: 1, paddingHorizontal: GEOSNAP_SPACING.lg },
  inspector: {
    flex: 1,
    borderWidth: 1,
    margin: GEOSNAP_SPACING.lg,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
  },
  inspectorTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    padding: GEOSNAP_SPACING.md,
    marginBottom: GEOSNAP_SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 14, fontWeight: '600' },
  cardSub: { fontSize: 12, marginTop: 4 },
  actionText: { fontSize: 13, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 40 },
});
