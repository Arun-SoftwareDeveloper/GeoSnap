import React from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme, useTranslation } from '../../hooks/useAppPreferences';

export function SplashScreen() {
  const { tokens } = useTheme();
  const { t } = useTranslation();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: tokens.bgCanvas }]}>
      <View style={styles.center}>
        <Svg width={92} height={92} viewBox="0 0 512 512" style={{ marginBottom: GEOSNAP_SPACING.lg }}>
          <Rect width="512" height="512" rx="112" fill="#101B2D" />
          <G transform="translate(160 164) scale(1.5)">
            <G fill="none" stroke="#183B56" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M64 8 C34 8 12 30 12 58 C12 78 27 98 43 113" />
              <Path d="M85 113 C101 98 116 78 116 58 C116 30 94 8 64 8" />
            </G>
            <G fill="#19D3C5">
              <Path d="M64 20 L81 30 L81 48 L64 58 L47 48 L47 30 Z" />
              <Path d="M91 34 L105 51 L96 69 L77 69 L67 52 L77 34 Z" fill="#45C6F2" />
              <Path d="M96 77 L87 96 L68 107 L68 85 L78 68 L96 68 Z" />
              <Path d="M64 72 L81 82 L81 101 L64 124 L47 101 L47 82 Z" fill="#183B56" />
              <Path d="M32 77 L41 96 L60 107 L60 85 L50 68 L32 68 Z" />
              <Path d="M37 34 L51 34 L61 52 L51 69 L32 69 L23 51 Z" fill="#45C6F2" />
            </G>
            <Path d="M64 43 L82 54 L82 75 L64 86 L46 75 L46 54 Z" fill="#101B2D" />
            <Path d="M64 51 L75 58 L75 71 L64 78 L53 71 L53 58 Z" fill="#FFFFFF" />
            <Circle cx="64" cy="64.5" r="5.2" fill="#19D3C5" />
          </G>
        </Svg>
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
  brandName: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  loading: { fontSize: 12, marginTop: GEOSNAP_SPACING.sm },
});
