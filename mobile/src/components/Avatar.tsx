import React from 'react';
import { Text, View } from 'react-native';
import { C, F } from '../theme';

// Avatar berisi huruf depan nama
export default function Avatar({ name, size = 48, tone = 'navy' }: { name: string; size?: number; tone?: 'navy' | 'sky' }) {
  const bg = tone === 'sky' ? C.sky : C.primarySoft;
  const fg = tone === 'sky' ? C.skyText : C.primary;
  const initial = name.replace(/^dr\.?\s*/i, '').trim().charAt(0).toUpperCase() || '?';
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontFamily: F.heading, color: fg, fontSize: size * 0.4 }}>{initial}</Text>
    </View>
  );
}
