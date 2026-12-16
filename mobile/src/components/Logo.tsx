import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { C, F } from '../theme';

interface Props {
  // ukuran logo
  size?: number;
  // tampilkan tulisan MediCare
  withText?: boolean;
  // warna tulisan
  tone?: 'light' | 'dark';
}

// Logo MediCare (sama dengan Web)
export default function Logo({ size = 72, withText = true, tone = 'light' }: Props) {
  return (
    <View style={styles.wrap} accessible accessibilityRole="image" accessibilityLabel="Logo MediCare">
      <Image
        source={require('../../assets/logo-tile.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
      {withText && (
        <Text style={[styles.text, { fontSize: size * 0.36, color: tone === 'light' ? C.onNavy : C.navy }]}>
          MediCare
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  text: { fontFamily: F.headingHeavy, marginTop: 10, letterSpacing: 0.2 },
});
