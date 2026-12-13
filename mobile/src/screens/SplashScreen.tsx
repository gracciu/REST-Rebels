import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Logo from '../components/Logo';
import { C } from '../theme';

export default function SplashScreen({ navigation }: any) {
  useEffect(() => {
    // Otomatis pindah ke Login setelah 2 detik
    const timer = setTimeout(() => navigation.replace('Login'), 2000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Logo />
      <ActivityIndicator size="small" color={C.blueDark} style={{ marginTop: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.blueBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
