import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import PressableScale from './PressableScale';
import { C, F, R, SHADOW, TOUCH } from '../theme';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: boolean;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export default function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconRight = false,
  disabled = false,
  loading = false,
  style,
  accessibilityHint,
}: Props) {
  const v = VARIANTS[variant];
  const off = disabled || loading;
  const iconEl = icon ? <Ionicons name={icon} size={18} color={v.fg} /> : null;

  return (
    <PressableScale
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: off, busy: loading }}
      scaleTo={off ? 1 : 0.97}
      style={(pressed) => [
        styles.base,
        { backgroundColor: pressed && !off ? v.bgPressed : v.bg, borderColor: v.border },
        off && styles.off,
        variant === 'primary' && !off && SHADOW.card,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.row}>
          {!iconRight && iconEl}
          <Text style={[styles.text, { color: v.fg }]}>{label}</Text>
          {iconRight && iconEl}
        </View>
      )}
    </PressableScale>
  );
}

const VARIANTS: Record<Variant, { bg: string; bgPressed: string; fg: string; border: string }> = {
  primary: { bg: C.primary, bgPressed: C.primaryPressed, fg: C.onPrimary, border: C.primary },
  outline: { bg: C.surface, bgPressed: C.primarySoft, fg: C.primary, border: C.primary },
  ghost: { bg: 'transparent', bgPressed: C.primarySoft, fg: C.primary, border: 'transparent' },
  danger: { bg: C.surface, bgPressed: C.errorSoft, fg: C.error, border: C.error },
};

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH,
    borderRadius: R.md,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontFamily: F.semibold, fontSize: 15 },
  off: { opacity: 0.45 },
});
