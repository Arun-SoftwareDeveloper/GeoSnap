import React from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';

export function SplashScreen() {
  const { tokens } = useTheme();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: tokens.bgCanvas }]}>
      <View style={styles.center}>
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: tokens.brandPrimaryMuted, borderColor: tokens.brandPrimary },
          ]}
        >
          <Text style={[styles.logoMark, { color: tokens.brandPrimary }]}>GS</Text>
        </View>
        <Text style={[styles.brandName, { color: tokens.textPrimary }]}>{t('brand.name')}</Text>
        <Text style={[styles.tagline, { color: tokens.textSecondary }]}>{t('brand.tagline')}</Text>
        <ActivityIndicator
          size="small"
          color={tokens.brandPrimary}
          style={{ marginTop: GEOSNAP_SPACING.xl }}
        />
        <Text style={[styles.loading, { color: tokens.textSecondary }]}>
          {t('splash.loading')}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  center: { alignItems: 'center', padding: GEOSNAP_SPACING.xl },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: GEOSNAP_RADIUS.xl,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: GEOSNAP_SPACING.lg,
  },
  logoMark: { fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  brandName: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  loading: { fontSize: 12, marginTop: GEOSNAP_SPACING.sm },
});
