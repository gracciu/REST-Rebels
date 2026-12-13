import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Logo from '../components/Logo';
import { useApp } from '../context/AppContext';
import { C } from '../theme';

export default function ProfileScreen({ navigation }: any) {
  const { user } = useApp();

  const rows: { label: string; value?: string }[] = [
    { label: 'Alamat', value: user?.alamat },
    { label: 'Jenis Kelamin', value: user?.jenisKelamin },
    { label: 'Tanggal Lahir', value: user?.tanggalLahir },
    { label: 'No Telp', value: user?.noTelp },
  ];

  const handleLogout = () => {
    navigation.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Logo size={0.6} />

        <View style={styles.avatar}>
          <Text style={{ fontSize: 40 }}>👤</Text>
        </View>
        <Text style={styles.name}>{user?.nama}</Text>

        <View style={styles.card}>
          {rows.map((r) => (
            <View key={r.label} style={styles.row}>
              <Text style={styles.label}>{r.label}</Text>
              <Text style={styles.value}>{r.value}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogout}>
          <Text style={styles.buttonText}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  content: { alignItems: 'center', padding: 20 },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: C.text,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    backgroundColor: C.white,
  },
  name: { fontSize: 22, fontWeight: 'bold', color: C.blueDark, marginTop: 8 },
  card: {
    alignSelf: 'stretch',
    backgroundColor: C.greenSoft,
    borderRadius: 16,
    padding: 14,
    marginTop: 20,
  },
  row: { backgroundColor: '#F1F8F5', borderRadius: 10, padding: 12, marginBottom: 10 },
  label: { fontSize: 13, color: C.grey },
  value: { fontSize: 15, fontWeight: 'bold', color: C.text, marginTop: 2 },
  button: {
    alignSelf: 'stretch',
    backgroundColor: C.green,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: { color: C.white, fontWeight: 'bold', fontSize: 15 },
});
