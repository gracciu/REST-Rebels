import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Logo from '../components/Logo';
import { useApp } from '../context/AppContext';
import { C } from '../theme';

export default function LoginScreen({ navigation }: any) {
  const { user } = useApp();
  const [phone, setPhone] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPass, setShowPass] = useState<boolean>(false);

  const handleLogin = () => {
    if (!phone || !password) {
      Alert.alert('Oops', 'Nomor telepon dan password wajib diisi.');
      return;
    }
    if (!user) {
      Alert.alert('Akun belum ada', 'Silakan buat akun terlebih dahulu.');
      return;
    }
    if (user.noTelp !== phone || user.password !== password) {
      Alert.alert('Gagal masuk', 'Nomor telepon atau password salah.');
      return;
    }
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.top}>
        <Logo size={0.8} />
      </View>

      <View style={styles.sheet}>
        <Text style={styles.title}>Selamat Datang</Text>
        <Text style={styles.subtitle}>Masuk (login) untuk mengelola kesehatan Anda</Text>

        <Text style={styles.label}>Nomor telepon</Text>
        <View style={styles.field}>
          <Text style={styles.icon}>👤</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan nomor telepon"
            placeholderTextColor={C.grey}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(text) => setPhone(text)}
          />
        </View>

        <Text style={[styles.label, { marginTop: 14 }]}>Password</Text>
        <View style={styles.field}>
          <Text style={styles.icon}>🔒</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan password"
            placeholderTextColor={C.grey}
            secureTextEntry={!showPass}
            value={password}
            onChangeText={(text) => setPassword(text)}
          />
          <TouchableOpacity onPress={() => setShowPass(!showPass)}>
            <Text>{showPass ? '🙈' : '👁'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Masuk</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Baru di Medicare? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Buat akun</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.blueBg },
  top: { height: 200, justifyContent: 'center' },
  sheet: {
    flex: 1,
    backgroundColor: '#F8FBFD',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
  },
  title: { fontSize: 26, fontWeight: 'bold', color: C.blueDark, marginBottom: 6 },
  subtitle: { fontSize: 14, color: C.grey, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: C.blueDark, marginBottom: 6 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.blueSoft,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: C.text, paddingVertical: 12, fontSize: 14 },
  button: {
    backgroundColor: C.blue,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 36,
  },
  buttonText: { color: C.white, fontWeight: 'bold', fontSize: 15 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  footerText: { color: C.grey, fontSize: 14 },
  link: { color: C.blue, fontWeight: 'bold', fontSize: 14 },
});
