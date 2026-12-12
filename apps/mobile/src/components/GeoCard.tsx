import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme } from '../hooks/useAppPreferences';

export function GeoCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const { tokens } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: tokens.cardBg,
          borderColor: tokens.cardBorder,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: GEOSNAP_RADIUS.lg,
    padding: GEOSNAP_SPACING.lg,
  },
});
