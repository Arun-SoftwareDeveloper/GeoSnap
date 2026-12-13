import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  evaluateLocationIntegrity,
  formatCaptureTimestamp,
  formatDecimalDegrees,
} from '@geosnap/shared';
import { useGeoSnapStore, type CapturedPhotoRecord } from '../../store/useGeoSnapStore';
import { useResponsiveLayout } from '../../theme/responsive';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import {
  countActiveFilters,
  filterGalleryPhotos,
  type GalleryFilter,
} from '../../services/GalleryRepository';
import { LocationDetailsScreen } from '../location/LocationDetailsScreen';

export function GalleryScreen() {
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();

  const photos = useGeoSnapStore((s) => s.photos);
  const currentFix = useGeoSnapStore((s) => s.currentFix);
  const softDeletePhoto = useGeoSnapStore((s) => s.softDeletePhoto);
  const restorePhoto = useGeoSnapStore((s) => s.restorePhoto);

  const [showDeleted, setShowDeleted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'gps' | 'nearby' | 'today'>('all');
  const [selected, setSelected] = useState<CapturedPhotoRecord | null>(null);
  const [locationModalPhoto, setLocationModalPhoto] = useState<CapturedPhotoRecord | null>(null);
  const { isTablet } = useResponsiveLayout();

  const activeFilter: GalleryFilter = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return {
      includeDeleted: showDeleted,
      searchQuery: searchQuery.trim() || null,
      hasGps: filterMode === 'gps' ? true : null,
      radiusMeters: filterMode === 'nearby' && currentFix ? 5000 : null,
      referenceFix: currentFix,
      fromMs: filterMode === 'today' ? startOfToday.getTime() : null,
    };
  }, [showDeleted, searchQuery, filterMode, currentFix]);

  const activeFilterCount = countActiveFilters(activeFilter);

  const visiblePhotos = useMemo(
    () =>
      filterGalleryPhotos(
        photos,
        activeFilter,
        filterMode === 'nearby' ? 'nearest' : 'newest',
      ),
    [photos, activeFilter, filterMode],
  );

  const normalizeUri = (uri: string) =>
    uri.startsWith('file://') || uri.startsWith('content://') ? uri : `file://${uri}`;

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

      {/* Search & Location/Metadata Filters */}
      <View style={styles.filterSection}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t('gallery.searchPlaceholder')}
          placeholderTextColor={tokens.textSecondary}
          style={[
            styles.searchInput,
            {
              backgroundColor: tokens.cardBg,
              color: tokens.textPrimary,
              borderColor: tokens.cardBorder,
              textAlign: isRTL ? 'right' : 'left',
            },
          ]}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {(
            [
              { id: 'all', label: t('gallery.filterAll') },
              { id: 'gps', label: t('gallery.filterWithGps') },
              { id: 'nearby', label: t('gallery.filterNearby') },
              { id: 'today', label: t('gallery.filterToday') },
            ] as const
          ).map((chip) => {
            const active = filterMode === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                onPress={() => setFilterMode(chip.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? tokens.buttonPrimaryBg : tokens.cardBg,
                    borderColor: active ? tokens.buttonPrimaryBg : tokens.cardBorder,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? tokens.buttonPrimaryText : tokens.textSecondary,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          {activeFilterCount > 0 ? (
            <TouchableOpacity
              onPress={() => {
                setFilterMode('all');
                setSearchQuery('');
              }}
              style={[styles.chip, { backgroundColor: tokens.bgElevated, borderColor: tokens.borderSubtle }]}
            >
              <Text style={{ color: tokens.brandPrimary, fontSize: 12, fontWeight: '700' }}>
                {t('gallery.clearFilters', { count: activeFilterCount })}
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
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
              <Image source={{ uri: normalizeUri(item.watermarkedUri) }} style={styles.thumb} />
              <View style={{ flex: 1, marginHorizontal: 10 }}>
                <Text style={[styles.cardTitle, { color: tokens.textPrimary }]} numberOfLines={1}>
                  {item.addressFormatted ?? formatCaptureTimestamp(item.capturedAtMs, item.timeZone)}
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
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.addressFormatted ?? t('preview.addressUnavailable')}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.fix
                    ? formatDecimalDegrees(selected.fix.latitude, selected.fix.longitude)
                    : t('camera.coordsUnavailable')}
                </Text>
                <TouchableOpacity
                  onPress={() => setLocationModalPhoto(selected)}
                  style={[styles.viewLocBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
                >
                  <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700', fontSize: 13 }}>
                    {t('gallery.viewCaptureLocation')}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={[styles.empty, { color: tokens.textSecondary }]}>
                {t('gallery.selectPrompt')}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Phone Photo Details Modal */}
      <Modal visible={!isTablet && Boolean(selected)} animationType="slide">
        {selected ? (
          <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
            <View style={[styles.header, { borderBottomWidth: 1, borderBottomColor: tokens.divider }]}>
              <Text style={[styles.inspectorTitle, { color: tokens.textPrimary }]}>
                {t('gallery.inspectorTitle')}
              </Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Text style={[styles.filterText, { color: tokens.brandPrimary }]}>
                  {t('preview.done')}
                </Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: GEOSNAP_SPACING.lg, gap: 12 }}>
              <Image
                source={{ uri: normalizeUri(selected.watermarkedUri) }}
                style={styles.detailImage}
                resizeMode="contain"
              />
              <View style={[styles.card, { backgroundColor: tokens.cardBg, borderColor: tokens.cardBorder, flexDirection: 'column', alignItems: 'flex-start', gap: 6 }]}>
                <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>
                  {selected.addressFormatted ?? t('preview.addressUnavailable')}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.fix
                    ? formatDecimalDegrees(selected.fix.latitude, selected.fix.longitude)
                    : t('camera.coordsUnavailable')}
                </Text>
                <Text style={[styles.cardSub, { color: tokens.textSecondary }]}>
                  {selected.width}x{selected.height} &bull; {selected.templateId}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setLocationModalPhoto(selected)}
                style={[styles.viewLocBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
              >
                <Text style={{ color: tokens.buttonPrimaryText, fontWeight: '700' }}>
                  {t('gallery.viewCaptureLocation')}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        ) : null}
      </Modal>

      {/* Capture Location Intelligence Modal */}
      {locationModalPhoto ? (
        <LocationDetailsScreen
          visible={Boolean(locationModalPhoto)}
          mode="photo"
          fix={locationModalPhoto.fix}
          integrity={evaluateLocationIntegrity(locationModalPhoto.fix, locationModalPhoto.capturedAtMs)}
          address={
            locationModalPhoto.addressFormatted
              ? {
                  formattedAddress: locationModalPhoto.addressFormatted,
                  street: null,
                  locality: null,
                  city: locationModalPhoto.city,
                  district: null,
                  state: null,
                  postalCode: null,
                  country: null,
                }
              : null
          }
          capturedAtMs={locationModalPhoto.capturedAtMs}
          timeZone={locationModalPhoto.timeZone}
          onClose={() => setLocationModalPhoto(null)}
        />
      ) : null}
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
  filterSection: { paddingHorizontal: GEOSNAP_SPACING.lg, gap: 10, marginBottom: 10 },
  searchInput: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  chipScroll: { flexDirection: 'row' },
  chip: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 8,
  },
  body: { flex: 1 },
  tabletSplit: { flexDirection: 'row' },
  list: { flex: 1, paddingHorizontal: GEOSNAP_SPACING.lg },
  inspector: {
    flex: 1,
    borderWidth: 1,
    margin: GEOSNAP_SPACING.lg,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
    gap: 8,
  },
  inspectorTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    padding: GEOSNAP_SPACING.md,
    marginBottom: GEOSNAP_SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  thumb: { width: 48, height: 48, borderRadius: GEOSNAP_RADIUS.sm, backgroundColor: '#111' },
  detailImage: { width: '100%', height: 340, borderRadius: GEOSNAP_RADIUS.lg, backgroundColor: '#000' },
  viewLocBtn: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 8,
  },
  cardTitle: { fontSize: 14, fontWeight: '600' },
  cardSub: { fontSize: 12, marginTop: 4 },
  actionText: { fontSize: 13, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 40 },
});
