import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Logo from '../components/Logo';
import { useApp } from '../context/AppContext';
import { User } from '../types';
import { C } from '../theme';

export default function RegisterScreen({ navigation }: any) {
  const { setUser } = useApp();
  const [nama, setNama] = useState<string>('');
  const [gender, setGender] = useState<User['jenisKelamin'] | ''>('');
  const [tglLahir, setTglLahir] = useState<string>('');
  const [alamat, setAlamat] = useState<string>('');
  const [noTelp, setNoTelp] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPass, setShowPass] = useState<boolean>(false);

  const handleRegister = () => {
    if (!nama || !gender || !tglLahir || !alamat || !noTelp || !password) {
      Alert.alert('Data belum lengkap', 'Mohon isi semua kolom.');
      return;
    }
    setUser({ nama, jenisKelamin: gender, tanggalLahir: tglLahir, alamat, noTelp, password });
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.top}>
        <Logo size={0.7} />
      </View>

      <ScrollView style={styles.sheet} contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.title}>Buat Akun</Text>

        <View style={styles.field}>
          <Text style={styles.icon}>👤</Text>
          <TextInput style={styles.input} placeholder="Nama" placeholderTextColor={C.grey}
            value={nama} onChangeText={(t) => setNama(t)} />
        </View>

        <View style={styles.genderRow}>
          {(['Laki-laki', 'Perempuan'] as const).map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.chip, gender === g && styles.chipActive]}
              onPress={() => setGender(g)}
            >
              <Text style={{ color: gender === g ? C.white : C.text }}>{g}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.field}>
          <Text style={styles.icon}>📅</Text>
          <TextInput style={styles.input} placeholder="Tanggal Lahir (DD/MM/YYYY)"
            placeholderTextColor={C.grey} value={tglLahir} onChangeText={(t) => setTglLahir(t)} />
        </View>

        <View style={styles.field}>
          <Text style={styles.icon}>🏠</Text>
          <TextInput style={styles.input} placeholder="Alamat" placeholderTextColor={C.grey}
            value={alamat} onChangeText={(t) => setAlamat(t)} />
        </View>

        <View style={styles.field}>
          <Text style={styles.icon}>📞</Text>
          <TextInput style={styles.input} placeholder="No Telp" placeholderTextColor={C.grey}
            keyboardType="phone-pad" value={noTelp} onChangeText={(t) => setNoTelp(t)} />
        </View>

        <View style={styles.field}>
          <Text style={styles.icon}>🔒</Text>
          <TextInput style={styles.input} placeholder="Masukkan password" placeholderTextColor={C.grey}
            secureTextEntry={!showPass} value={password} onChangeText={(t) => setPassword(t)} />
          <TouchableOpacity onPress={() => setShowPass(!showPass)}>
            <Text>{showPass ? '🙈' : '👁'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Buat Akun</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.blueBg },
  top: { height: 150, justifyContent: 'center' },
  sheet: {
    flex: 1,
    backgroundColor: '#F8FBFD',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
  },
  title: { fontSize: 26, fontWeight: 'bold', color: C.blueDark, marginBottom: 14 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.blueSoft,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: C.text, paddingVertical: 12, fontSize: 14 },
  genderRow: { flexDirection: 'row', marginBottom: 12 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: C.blueSoft,
    borderWidth: 1,
    borderColor: C.border,
    marginRight: 10,
  },
  chipActive: { backgroundColor: C.blue },
  button: {
    backgroundColor: C.blue,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: C.white, fontWeight: 'bold', fontSize: 15 },
});
