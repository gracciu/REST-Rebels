import React, { useRef, useState } from 'react';
import PressableScale from '../components/PressableScale';
import Ionicons from '@expo/vector-icons/Ionicons';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import TextField from '../components/TextField';
import BirthDateField from '../components/BirthDateField';
import FieldError from '../components/FieldError';
import { useApp } from '../context/AppContext';
import { AuthScreenProps } from '../navigation/types';
import { Gender } from '../types';
import { C, F, R, TOUCH } from '../theme';
import { parseBirthInput } from '../utils/date';
import { fail, select } from '../utils/haptics';

type Field = 'phone' | 'password' | 'confirm' | 'name' | 'gender' | 'birth' | 'address';

const GENDERS: { value: Gender; label: string; icon: 'male' | 'female' }[] = [
  { value: 'L', label: 'Laki-laki', icon: 'male' },
  { value: 'P', label: 'Perempuan', icon: 'female' },
];

// Format tanggal otomatis jadi DD/MM/YYYY
function maskDate(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

// Cek kekuatan password (0-3)
function passwordStrength(p: string): 0 | 1 | 2 | 3 {
  if (!p) return 0;
  const hasLetter = /[A-Za-z]/.test(p);
  const hasDigit = /\d/.test(p);
  if (p.length < 8 || !hasLetter || !hasDigit) return 1;
  if (p.length >= 12 || /[^A-Za-z0-9]/.test(p)) return 3;
  return 2;
}

const STRENGTH = [
  null,
  { label: 'Lemah: minimal 8 karakter, ada huruf dan angka', color: '#B42318' },
  { label: 'Cukup', color: '#9A5B06' },
  { label: 'Kuat', color: '#166534' },
] as const;

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { register } = useApp();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [step, setStep] = useState<1 | 2>(1);

  // Langkah 1: akun
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  // Langkah 2: data diri
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [birth, setBirth] = useState('');
  const [address, setAddress] = useState('');

  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  // Hapus pesan error saat input diubah
  const clearError = (f: Field) =>
    setErrors((e) => {
      if (!e[f]) return e;
      const next = { ...e };
      delete next[f];
      return next;
    });
  const [formError, setFormError] = useState('');
  // true saat menunggu jawaban server
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);
  const cleanPhone = phone.replace(/[\s-]/g, '');

  const goToStep = (s: 1 | 2) => {
    setStep(s);
    setErrors({});
    setFormError('');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const handleNext = () => {
    const e: Partial<Record<Field, string>> = {};
    if (!cleanPhone) e.phone = 'Nomor HP wajib diisi.';
    else if (!/^(\+62|0)8\d{7,11}$/.test(cleanPhone)) e.phone = 'Nomor HP tidak valid. Contoh: 081234567890.';
    if (!password) e.password = 'Kata sandi wajib diisi.';
    else if (strength < 2) e.password = 'Minimal 8 karakter, berisi huruf dan angka.';
    if (!confirm) e.confirm = 'Ketik ulang kata sandi.';
    else if (confirm !== password) e.confirm = 'Kata sandi tidak sama.';
    setErrors(e);
    if (Object.keys(e).length === 0) goToStep(2);
    else fail();
  };

  const handleRegister = async () => {
    const e: Partial<Record<Field, string>> = {};
    const birthISO = parseBirthInput(birth);
    if (!name.trim()) e.name = 'Nama wajib diisi.';
    if (!gender) e.gender = 'Pilih jenis kelamin.';
    if (!birth) e.birth = 'Tanggal lahir wajib diisi.';
    else if (!birthISO) e.birth = 'Tanggal tidak valid. Gunakan format DD/MM/YYYY.';
    if (!address.trim()) e.address = 'Alamat wajib diisi.';
    setErrors(e);
    setFormError('');
    if (Object.keys(e).length > 0 || !gender || !birthISO) {
      fail();
      return;
    }

    setLoading(true);
    const res = await register({
      name: name.trim(),
      gender,
      birth_date: birthISO,
      address: address.trim(),
      phone: cleanPhone,
      password,
    });
    setLoading(false);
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
          <PressableScale haptic={false} scaleTo={0.94}
            onPress={() => (step === 2 ? goToStep(1) : navigation.goBack())}
            accessibilityRole="button"
            accessibilityLabel={step === 2 ? 'Kembali ke langkah 1' : 'Kembali ke halaman masuk'}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={22} color={C.onNavy} />
          </PressableScale>
          <Text style={styles.topTitle} accessibilityRole="header">
            {step === 1 ? 'Buat Akun' : 'Data Diri'}
          </Text>
          <Text style={styles.topSub}>
            {step === 1 ? 'Nomor HP dan kata sandi untuk masuk.' : 'Isi sesuai kartu identitas.'}
          </Text>
          <View style={styles.steps} accessibilityLabel={`Langkah ${step} dari 2`}>
            <View style={[styles.stepBar, styles.stepOn]} />
            <View style={[styles.stepBar, step === 2 && styles.stepOn]} />
          </View>
          <Text style={styles.stepText}>Langkah {step} dari 2</Text>
        </View>

        <ScrollView overScrollMode="never"
          ref={scrollRef}
          style={styles.sheet}
          contentContainerStyle={styles.sheetContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {formError ? (
            <View style={styles.alert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={C.error} />
              <Text style={styles.alertText}>{formError}</Text>
            </View>
          ) : null}

          {step === 1 ? (
            <>
              <TextField
                label="Nomor HP"
                icon="call-outline"
                placeholder="Contoh: 081234567890"
                keyboardType="phone-pad"
                autoComplete="tel"
                value={phone}
                onChangeText={(t) => {
                  setPhone(t);
                  clearError('phone');
                }}
                error={errors.phone}
                hint="Pastikan nomor aktif."
              />
              <TextField
                label="Kata sandi"
                icon="lock-closed-outline"
                placeholder="Minimal 8 karakter"
                password
                autoComplete="new-password"
                textContentType="newPassword"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  clearError('password');
                }}
                error={errors.password}
              />
              {strength > 0 && !errors.password ? (
                <View style={styles.strength} accessibilityLabel={`Kekuatan kata sandi: ${STRENGTH[strength]!.label}`}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3].map((n) => (
                      <View
                        key={n}
                        style={[styles.strengthBar, n <= strength && { backgroundColor: STRENGTH[strength]!.color }]}
                      />
                    ))}
                  </View>
                  <Text style={[styles.strengthText, { color: STRENGTH[strength]!.color }]}>
                    {STRENGTH[strength]!.label}
                  </Text>
                </View>
              ) : null}
              <TextField
                label="Ulangi kata sandi"
                icon="lock-closed-outline"
                placeholder="Ketik ulang kata sandi"
                password
                autoComplete="new-password"
                textContentType="newPassword"
                value={confirm}
                onChangeText={(t) => {
                  setConfirm(t);
                  clearError('confirm');
                }}
                error={errors.confirm}
                returnKeyType="next"
                onSubmitEditing={handleNext}
              />
              <AppButton label="Lanjut" icon="arrow-forward" iconRight onPress={handleNext} style={{ marginTop: 8 }} />
            </>
          ) : (
            <>
              <TextField
                label="Nama lengkap"
                icon="person-outline"
                placeholder="Masukkan nama lengkap"
                autoCapitalize="words"
                autoComplete="name"
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  clearError('name');
                }}
                error={errors.name}
              />

              <Text style={styles.label}>Jenis kelamin</Text>
              <View style={styles.genderRow} accessibilityRole="radiogroup">
                {GENDERS.map((g) => {
                  const on = gender === g.value;
                  return (
                    <PressableScale haptic={false} scaleTo={0.94}
                      key={g.value}
                      onPress={() => {
                        select();
                        setGender(g.value);
                        clearError('gender');
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      style={[styles.chip, on && styles.chipOn, errors.gender && !gender && styles.chipError]}
                    >
                      <Ionicons name={g.icon} size={18} color={on ? C.onPrimary : C.muted} />
                      <Text style={[styles.chipText, on && { color: C.onPrimary }]}>{g.label}</Text>
                    </PressableScale>
                  );
                })}
              </View>
              <FieldError message={!gender ? errors.gender : null} />
              <View style={{ height: 14 }} />

              <BirthDateField
                value={birth}
                onChangeText={(t) => {
                  setBirth(maskDate(t));
                  clearError('birth');
                }}
                error={errors.birth}
              />
              <TextField
                label="Alamat"
                icon="home-outline"
                placeholder="Masukkan alamat"
                autoComplete="street-address"
                value={address}
                onChangeText={(t) => {
                  setAddress(t);
                  clearError('address');
                }}
                error={errors.address}
              />


              <AppButton label="Buat akun" onPress={handleRegister} loading={loading} style={{ marginTop: 8 }} />

              {/* Persetujuan cukup sebagai keterangan, tidak perlu dicentang */}
              <View style={styles.consent}>
                <Ionicons name="shield-checkmark-outline" size={16} color={C.muted} />
                <Text style={styles.consentText}>
                  Dengan membuat akun, kamu setuju data dipakai MediCare untuk keperluan layanan klinik.
                </Text>
              </View>
            </>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Sudah punya akun?</Text>
            <PressableScale haptic={false} scaleTo={0.94} onPress={() => navigation.goBack()} accessibilityRole="link" hitSlop={10} style={styles.linkBtn}>
              <Text style={styles.link}>Masuk</Text>
            </PressableScale>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  top: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20 },
  back: {
    width: TOUCH,
    height: TOUCH,
    marginLeft: -12,
    borderRadius: TOUCH / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { fontFamily: F.heading, fontSize: 26, color: C.onNavy, marginTop: 4 },
  topSub: { fontFamily: F.regular, fontSize: 14, color: C.onNavyMuted, marginTop: 4 },
  steps: { flexDirection: 'row', gap: 6, marginTop: 16 },
  stepBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)' },
  stepOn: { backgroundColor: C.accent },
  stepText: { fontFamily: F.medium, fontSize: 12, color: C.onNavyMuted, marginTop: 6 },
  sheet: { flex: 1, backgroundColor: C.page, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetContent: { padding: 24, paddingBottom: 48 },
  label: { fontFamily: F.semibold, fontSize: 14, color: C.text2, marginBottom: 6 },
  genderRow: { flexDirection: 'row', gap: 10 },
  chip: {
    flex: 1,
    minHeight: TOUCH,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: R.md,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.borderInput,
  },
  chipOn: { backgroundColor: C.primary, borderColor: C.primary },
  chipError: { borderColor: C.error, borderWidth: 2 },
  chipText: { fontFamily: F.medium, fontSize: 15, color: C.text },
  strength: { marginTop: -6, marginBottom: 14 },
  strengthBars: { flexDirection: 'row', gap: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: C.border },
  strengthText: { fontFamily: F.medium, fontSize: 12.5, marginTop: 6 },
  consent: { flexDirection: 'row', gap: 8, marginTop: 14, paddingHorizontal: 4 },
  consentText: { flex: 1, fontFamily: F.regular, fontSize: 12.5, color: C.muted, lineHeight: 18 },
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
