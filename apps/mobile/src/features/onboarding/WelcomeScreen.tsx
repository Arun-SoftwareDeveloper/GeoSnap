import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';
import { onboardingStateManager } from '../../services/OnboardingStateManager';

export function WelcomeScreen() {
  const { tokens } = useTheme();
  const { isRTL, t } = useTranslation();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.bgCanvas }]}>
      <View style={[styles.card, { backgroundColor: tokens.bgSurface, borderColor: tokens.borderSubtle }]}>
        <Text style={[styles.kicker, { color: tokens.brandPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('brand.name').toUpperCase()}
        </Text>
        <Text style={[styles.title, { color: tokens.textPrimary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('welcome.title')}
        </Text>
        <Text style={[styles.body, { color: tokens.textSecondary, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('welcome.subtitle')}
        </Text>

        <TouchableOpacity
          onPress={() => onboardingStateManager.goToStep('tour')}
          style={[styles.primaryBtn, { backgroundColor: tokens.buttonPrimaryBg }]}
        >
          <Text style={[styles.primaryText, { color: tokens.buttonPrimaryText }]}>
            {t('welcome.startTour')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => void onboardingStateManager.skipTour()}
          style={[styles.secondaryBtn, { backgroundColor: tokens.buttonSecondaryBg }]}
        >
          <Text style={[styles.secondaryText, { color: tokens.buttonSecondaryText }]}>
            {t('welcome.skipToApp')}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: GEOSNAP_SPACING.xl },
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.xl,
    padding: GEOSNAP_SPACING.xl,
    maxWidth: 520,
    alignSelf: 'center',
    width: '100%',
    gap: GEOSNAP_SPACING.md,
  },
  kicker: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 28, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 22, marginBottom: GEOSNAP_SPACING.sm },
  primaryBtn: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  primaryText: { fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  secondaryText: { fontSize: 15, fontWeight: '600' },
});
