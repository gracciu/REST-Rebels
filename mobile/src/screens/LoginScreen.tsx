import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import Logo from '../components/Logo';
import TextField from '../components/TextField';
import { useApp } from '../context/AppContext';
import { AuthScreenProps } from '../navigation/types';
import { C, F, R } from '../theme';
import { fail } from '../utils/haptics';

export default function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const { login } = useApp();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  // true saat menunggu jawaban server
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const e: typeof errors = {};
    if (!phone.trim()) e.phone = 'Nomor HP wajib diisi.';
    if (!password) e.password = 'Kata sandi wajib diisi.';
    setErrors(e);
    setFormError('');
    if (e.phone || e.password) {
      fail();
      return;
    }

    setLoading(true);
    const res = await login(phone, password);
    setLoading(false);
    // Kalau berhasil, otomatis pindah ke halaman utama
    if (!res.ok) {
      fail();
      setFormError(res.message);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FocusStatusBar style="light" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={styles.top}>
          <Logo size={72} />
        </View>

        <ScrollView overScrollMode="never" style={styles.sheet} contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}>
          <Text style={styles.title} accessibilityRole="header">Selamat Datang</Text>
          <Text style={styles.subtitle}>Masuk untuk mengatur janji temu dengan dokter.</Text>

          {formError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={C.error} />
              <Text style={styles.alertText}>{formError}</Text>
            </View>
          ) : null}

          <TextField
            label="Nomor HP"
            icon="call-outline"
            placeholder="Contoh: 081234567890"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              setErrors((e) => ({ ...e, phone: undefined }));
              setFormError('');
            }}
            error={errors.phone}
            returnKeyType="next"
          />
          <TextField
            label="Kata sandi"
            icon="lock-closed-outline"
            placeholder="Masukkan kata sandi"
            password
            autoComplete="password"
            textContentType="password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setErrors((e) => ({ ...e, password: undefined }));
              setFormError('');
            }}
            error={errors.password}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />

          <AppButton label="Masuk" onPress={handleLogin} loading={loading} style={{ marginTop: 10 }} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Baru di MediCare?</Text>
            <Pressable
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="link"
              hitSlop={10}
              style={styles.linkBtn}
            >
              <Text style={styles.link}>Buat akun</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  top: { height: 190, justifyContent: 'center' },
  sheet: { flex: 1, backgroundColor: C.page, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetContent: { padding: 24, paddingBottom: 40 },
  title: { fontFamily: F.heading, fontSize: 26, color: C.navy },
  subtitle: { fontFamily: F.regular, fontSize: 14, color: C.muted, marginTop: 4, marginBottom: 22 },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.errorSoft,
    borderRadius: R.md,
    padding: 12,
    marginBottom: 16,
  },
  alertText: { fontFamily: F.medium, fontSize: 14, color: C.error, flex: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 18 },
  footerText: { fontFamily: F.regular, color: C.muted, fontSize: 14 },
  linkBtn: { paddingHorizontal: 6, paddingVertical: 10 },
  link: { fontFamily: F.semibold, color: C.link, fontSize: 14 },
});
