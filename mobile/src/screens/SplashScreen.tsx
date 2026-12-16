import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Logo from '../components/Logo';
import { C } from '../theme';

// Splash screen
export default function SplashScreen({ fontsReady = true }: { fontsReady?: boolean }) {
  return (
    <View style={styles.container}>
      <Logo size={96} />
      {/* Pakai font bawaan dulu sebelum font selesai dimuat */}
      <Text style={[styles.tagline, fontsReady && { fontFamily: 'Inter_400Regular' }]}>
        Janji temu dokter jadi mudah
      </Text>
      <ActivityIndicator size="small" color={C.accent} style={{ marginTop: 28 }} accessibilityLabel="Memuat" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy, justifyContent: 'center', alignItems: 'center' },
  tagline: { color: C.onNavyMuted, fontSize: 14, marginTop: 8 },
});
