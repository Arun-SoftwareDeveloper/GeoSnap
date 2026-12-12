import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  GEOSNAP_COLORS,
  GEOSNAP_RADIUS,
  GEOSNAP_SPACING,
  type ThemePreference,
} from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { onboardingStateManager } from '../../services/OnboardingStateManager';

interface Props {
  isSettingsMode?: boolean;
  onDone?: () => void;
}

export function AppearanceSelectionScreen({ isSettingsMode = false, onDone }: Props) {
  const { tokens, preference, setThemePreference } = useTheme();
  const { isRTL, t } = useTranslation();

  const options: {
    id: ThemePreference;
    title: string;
    desc: string;
    swatchBg: string;
    swatchCard: string;
    swatchText: string;
  }[] = [
    {
      id: 'light',
      title: t('appearance.light.title'),
      desc: t('appearance.light.desc'),
      swatchBg: GEOSNAP_COLORS.light.bgCanvas,
      swatchCard: GEOSNAP_COLORS.light.bgSurface,
      swatchText: GEOSNAP_COLORS.light.textPrimary,
    },
    {
      id: 'dark',
      title: t('appearance.dark.title'),
      desc: t('appearance.dark.desc'),
      swatchBg: GEOSNAP_COLORS.dark.bgCanvas,
      swatchCard: GEOSNAP_COLORS.dark.bgSurface,
      swatchText: GEOSNAP_COLORS.dark.textPrimary,
    },
    {
      id: 'system',
      title: t('appearance.system.title'),
      desc: t('appearance.system.desc'),
      swatchBg: GEOSNAP_COLORS.dark.bgElevated,
      swatchCard: GEOSNAP_COLORS.light.bgSurface,
      swatchText: GEOSNAP_COLORS.light.textPrimary,
    },
  ];

  const handleContinue = () => {
    if (isSettingsMode && onDone) {
      onDone();
    } else {
      onboardingStateManager.goToStep('welcome');
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('appearance.title')}
        </Text>
        <Text style={[styles.subtitle, { color: tokens.textSecondary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('appearance.subtitle')}
        </Text>

        <View style={styles.cards}>
          {options.map((opt) => {
            const selected = preference === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => void setThemePreference(opt.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[
                  styles.card,
                  {
                    backgroundColor: selected ? tokens.brandPrimaryMuted : tokens.bgSurface,
                    borderColor: selected ? tokens.brandPrimary : tokens.borderSubtle,
                  },
                ]}
              >
                {/* Visual Mini Preview */}
                <View style={[styles.swatch, { backgroundColor: opt.swatchBg }]}>
                  <View style={[styles.swatchHeader, { backgroundColor: opt.swatchCard }]}>
                    <View style={[styles.swatchDot, { backgroundColor: GEOSNAP_COLORS.status.fresh }]} />
                    <View style={[styles.swatchLine, { backgroundColor: opt.swatchText, opacity: 0.5 }]} />
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: tokens.textPrimary }]}>{opt.title}</Text>
                  <Text style={[styles.cardDesc, { color: tokens.textSecondary }]}>{opt.desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: tokens.divider }]}>
        {!isSettingsMode && (
          <TouchableOpacity
            onPress={() => onboardingStateManager.goToStep('language')}
            style={[styles.backBtn, { backgroundColor: tokens.buttonSecondaryBg }]}
          >
            <Text style={[styles.backText, { color: tokens.buttonSecondaryText }]}>
              {t('common.back')}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={handleContinue}
          style={[styles.continueBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
        >
          <Text style={[styles.continueText, { color: tokens.buttonPrimaryText }]}>
            {isSettingsMode ? t('common.save') : t('common.continue')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: GEOSNAP_SPACING.lg, gap: GEOSNAP_SPACING.md },
  title: { fontSize: 24, fontWeight: '800' },
  subtitle: { fontSize: 14, lineHeight: 20 },
  cards: { gap: GEOSNAP_SPACING.md, marginTop: GEOSNAP_SPACING.sm },
  card: {
    borderWidth: 2,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: GEOSNAP_SPACING.md,
  },
  swatch: {
    width: 64,
    height: 48,
    borderRadius: GEOSNAP_RADIUS.sm,
    padding: 6,
    justifyContent: 'flex-start',
  },
  swatchHeader: {
    borderRadius: 4,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  swatchDot: { width: 6, height: 6, borderRadius: 3 },
  swatchLine: { height: 4, flex: 1, borderRadius: 2 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardDesc: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  footer: {
    padding: GEOSNAP_SPACING.lg,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: GEOSNAP_SPACING.md,
  },
  backBtn: {
    flex: 1,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  backText: { fontSize: 15, fontWeight: '700' },
  continueBtn: {
    flex: 2,
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  continueText: { fontSize: 15, fontWeight: '700' },
});
