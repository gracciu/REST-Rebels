import React, { useState } from 'react';
import PressableScale from '../components/PressableScale';
import Ionicons from '@expo/vector-icons/Ionicons';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import BirthDateField from '../components/BirthDateField';
import FieldError from '../components/FieldError';
import { useApp } from '../context/AppContext';
import { MainScreenProps } from '../navigation/types';
import { Gender } from '../types';
import { C, F, R, TOUCH } from '../theme';
import { isoToInput, maskDate, parseBirthInput } from '../utils/date';
import { fail, select, success } from '../utils/haptics';

type Field = 'name' | 'phone' | 'birth' | 'address';

const GENDERS: { value: Gender; label: string; icon: 'male' | 'female' }[] = [
  { value: 'L', label: 'Laki-laki', icon: 'male' },
  { value: 'P', label: 'Perempuan', icon: 'female' },
];

// Field mengikuti tabel patients di API
export default function EditProfileScreen({ navigation }: MainScreenProps<'EditProfile'>) {
  const { user, updateProfile } = useApp();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [gender, setGender] = useState<Gender>(user?.gender ?? 'L');
  const [birth, setBirth] = useState(user ? isoToInput(user.birth_date) : '');
  const [address, setAddress] = useState(user?.address ?? '');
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

  const handleSave = async () => {
    const e: Partial<Record<Field, string>> = {};
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const birthISO = parseBirthInput(birth);
    if (!name.trim()) e.name = 'Nama wajib diisi.';
    if (!cleanPhone) e.phone = 'Nomor HP wajib diisi.';
    else if (!/^(\+62|0)8\d{7,11}$/.test(cleanPhone)) e.phone = 'Nomor HP tidak valid. Contoh: 081234567890.';
    if (!birth) e.birth = 'Tanggal lahir wajib diisi.';
    else if (!birthISO) e.birth = 'Tanggal tidak valid. Gunakan format DD/MM/YYYY.';
    if (!address.trim()) e.address = 'Alamat wajib diisi.';
    setErrors(e);
    setFormError('');
    if (Object.keys(e).length > 0 || !birthISO) {
      fail();
      return;
    }
    setLoading(true);
    const res = await updateProfile({ name: name.trim(), phone: cleanPhone, gender, birth_date: birthISO, address: address.trim() });
    setLoading(false);
    if (!res.ok) {
      fail();
      setFormError(res.message);
      return;
    }
    success();
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <FocusStatusBar style="dark" />
      <ScreenHeader title="Ubah Profil" subtitle="Pastikan data sesuai identitas." onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView overScrollMode="never" contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextField
            label="Nama lengkap"
            icon="person-outline"
            autoCapitalize="words"
            autoComplete="name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              clearError('name');
            }}
            error={errors.name}
          />
          <TextField
            label="Nomor HP"
            icon="call-outline"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              clearError('phone');
            }}
            error={errors.phone}
            hint="Nomor ini juga dipakai untuk masuk."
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
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.chip, on && styles.chipOn]}
                >
                  <Ionicons name={g.icon} size={18} color={on ? C.onPrimary : C.muted} />
                  <Text style={[styles.chipText, on && { color: C.onPrimary }]}>{g.label}</Text>
                </PressableScale>
              );
            })}
          </View>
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
            autoComplete="street-address"
            value={address}
            onChangeText={(t) => {
              setAddress(t);
              clearError('address');
            }}
            error={errors.address}
          />

          <FieldError message={formError} />
          <AppButton label="Simpan" icon="checkmark" onPress={handleSave} loading={loading} style={{ marginTop: 12 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  content: { padding: 20, paddingBottom: 40 },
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
  chipText: { fontFamily: F.medium, fontSize: 15, color: C.text },
});
