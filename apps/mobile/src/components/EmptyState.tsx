import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme } from '../hooks/useAppPreferences';
import { GeoButton } from './GeoButton';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { tokens } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: tokens.textPrimary }]}>{title}</Text>
      <Text style={[styles.desc, { color: tokens.textSecondary }]}>{description}</Text>
      {actionLabel && onAction ? (
        <GeoButton
          label={actionLabel}
          onPress={onAction}
          style={{ marginTop: GEOSNAP_SPACING.md }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: GEOSNAP_SPACING.xl,
    gap: 8,
  },
  title: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  desc: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 320 },
});
