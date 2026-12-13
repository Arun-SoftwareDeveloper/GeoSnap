import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING, type TranslationKey } from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { onboardingStateManager } from '../../services/OnboardingStateManager';
import { TourIllustration } from '../../components/TourIllustration';

const TOUR_SLIDES: { titleKey: TranslationKey; bodyKey: TranslationKey }[] = [
  { titleKey: 'tour.slide1.title', bodyKey: 'tour.slide1.body' },
  { titleKey: 'tour.slide2.title', bodyKey: 'tour.slide2.body' },
  { titleKey: 'tour.slide3.title', bodyKey: 'tour.slide3.body' },
  { titleKey: 'tour.slide4.title', bodyKey: 'tour.slide4.body' },
  { titleKey: 'tour.slide5.title', bodyKey: 'tour.slide5.body' },
  { titleKey: 'tour.slide6.title', bodyKey: 'tour.slide6.body' },
  { titleKey: 'tour.slide7.title', bodyKey: 'tour.slide7.body' },
];

export function GuidedTourScreen() {
  const [index, setIndex] = useState(0);
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();

  const slide = TOUR_SLIDES[index]!;
  const isLast = index === TOUR_SLIDES.length - 1;

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.topBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.progressText, { color: tokens.textSecondary }]}>
          {t('tour.progress', { current: index + 1, total: TOUR_SLIDES.length })}
        </Text>
        <TouchableOpacity onPress={() => void onboardingStateManager.skipTour()}>
          <Text style={[styles.skipText, { color: tokens.brandPrimary }]}>{t('common.skip')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.center}>
        <View
          style={[
            styles.slideCard,
            { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle },
          ]}
        >
          <View style={styles.dotsRow}>
            {TOUR_SLIDES.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i === index ? tokens.brandPrimary : tokens.borderSubtle,
                    width: i === index ? 20 : 8,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.illustrationWrap}>
            <TourIllustration slideIndex={index} />
          </View>

          <Text style={[styles.title, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
            {t(slide.titleKey)}
          </Text>
          <Text style={[styles.body, { color: tokens.textSecondary, textAlign: isRTL ? 'right' : 'left' }]}>
            {t(slide.bodyKey)}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          disabled={index === 0}
          onPress={() => setIndex((i) => Math.max(0, i - 1))}
          style={[
            styles.navBtn,
            { backgroundColor: tokens.buttonSecondaryBg, opacity: index === 0 ? 0.4 : 1 },
          ]}
        >
          <Text style={[styles.navText, { color: tokens.buttonSecondaryText }]}>
            {t('common.back')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (isLast) {
              void onboardingStateManager.completeTour();
            } else {
              setIndex((i) => Math.min(TOUR_SLIDES.length - 1, i + 1));
            }
          }}
          style={[styles.primaryBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
        >
          <Text style={[styles.primaryText, { color: tokens.buttonPrimaryText }]}>
            {isLast ? t('tour.finish') : t('common.next')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    padding: GEOSNAP_SPACING.lg,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: { fontSize: 13, fontWeight: '600' },
  skipText: { fontSize: 14, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', padding: GEOSNAP_SPACING.lg },
  slideCard: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.xl,
    padding: GEOSNAP_SPACING.xl,
    maxWidth: 520,
    alignSelf: 'center',
    width: '100%',
    gap: GEOSNAP_SPACING.md,
  },
  dotsRow: { flexDirection: 'row', gap: 6, marginBottom: GEOSNAP_SPACING.sm },
  dot: { height: 8, borderRadius: 4 },
  illustrationWrap: { alignItems: 'center', marginVertical: GEOSNAP_SPACING.sm },
  title: { fontSize: 24, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 22 },
  footer: {
    padding: GEOSNAP_SPACING.lg,
    gap: GEOSNAP_SPACING.md,
  },
  navBtn: {
    flex: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  navText: { fontSize: 15, fontWeight: '700' },
  primaryBtn: {
    flex: 2,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  primaryText: { fontSize: 15, fontWeight: '700' },
});
