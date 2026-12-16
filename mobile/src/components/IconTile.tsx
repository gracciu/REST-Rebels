import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleProp, View, ViewStyle } from 'react-native';
import { C } from '../theme';

export type IconTone = 'navy' | 'sky' | 'solid';

const TONES: Record<IconTone, { bg: string; fg: string }> = {
  navy: { bg: C.primarySoft, fg: C.primary },
  sky: { bg: C.sky, fg: C.skyText },
  solid: { bg: C.primary, fg: C.accent },
};

interface Props {
  name: keyof typeof Ionicons.glyphMap;
  tone?: IconTone;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

// Ikon dengan background kotak
export default function IconTile({ name, tone = 'navy', size = 44, style }: Props) {
  const t = TONES[tone];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width: size, height: size, borderRadius: size * 0.32, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' },
        style,
      ]}
    >
      <Ionicons name={name} size={size * 0.5} color={t.fg} />
    </View>
  );
}
