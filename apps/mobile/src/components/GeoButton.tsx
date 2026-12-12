import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type ViewStyle,
} from 'react-native';
import { GEOSNAP_RADIUS, GEOSNAP_SPACING } from '@geosnap/shared';
import { useTheme } from '../hooks/useAppPreferences';

interface GeoButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
}

export function GeoButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  accessibilityHint,
}: GeoButtonProps) {
  const { tokens } = useTheme();

  const bg =
    variant === 'primary'
      ? tokens.buttonPrimaryBg
      : variant === 'secondary'
        ? tokens.buttonSecondaryBg
        : 'transparent';

  const textColor =
    variant === 'primary'
      ? tokens.buttonPrimaryText
      : variant === 'secondary'
        ? tokens.buttonSecondaryText
        : tokens.brandPrimary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading }}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: GEOSNAP_RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: GEOSNAP_SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
  },
});
