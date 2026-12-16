import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { MainNavigation } from '../navigation/types';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { ScrollView, StyleSheet, Text, View, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import ConfirmDialog from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import useRefresh from '../hooks/useRefresh';
import { C, F, R, SHADOW } from '../theme';
import { formatBirthDate } from '../utils/date';

export default function ProfileScreen() {
  const { user, logout } = useApp();
  const navigation = useNavigation<MainNavigation>();
  const { refreshing, onRefresh } = useRefresh();
  const tabBarHeight = useBottomTabBarHeight();
  const initial = user?.name.trim().charAt(0).toUpperCase() ?? '?';

  const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }[] = [
    { icon: 'call-outline', label: 'Nomor HP', value: user?.phone ?? '-' },
    { icon: 'person-outline', label: 'Jenis kelamin', value: user ? (user.gender === 'L' ? 'Laki-laki' : 'Perempuan') : '-' },
    { icon: 'calendar-outline', label: 'Tanggal lahir', value: user?.birth_date ? formatBirthDate(user.birth_date) : '-' },
    { icon: 'home-outline', label: 'Alamat', value: user?.address || '-' },
  ];

  const [confirmLogout, setConfirmLogout] = useState(false);
  const handleLogout = () => setConfirmLogout(true);

  return (
    <View style={styles.container}>
      <FocusStatusBar style="light" />
      <SafeAreaView edges={['top']} style={styles.hero}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name} accessibilityRole="header">{user?.name}</Text>
        <Text style={styles.sub}>Pasien MediCare</Text>
      </SafeAreaView>

      <ScrollView overScrollMode="never"
        contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 24 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.primary]} tintColor={C.primary} />}
      >
        <Text style={styles.section}>Data diri</Text>
        <View style={styles.card}>
          {rows.map((r, i) => (
            <View
              key={r.label}
              style={[styles.row, i < rows.length - 1 && styles.rowBorder]}
              accessible
              accessibilityLabel={`${r.label}: ${r.value}`}
            >
              <View style={styles.rowIcon}>
                <Ionicons name={r.icon} size={18} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{r.label}</Text>
                <Text style={styles.value}>{r.value}</Text>
              </View>
            </View>
          ))}
        </View>

        <AppButton label="Ubah profil" icon="create-outline" variant="outline" onPress={() => navigation.navigate('EditProfile')} style={{ marginTop: 24 }} />
        <AppButton label="Keluar" icon="log-out-outline" variant="danger" onPress={handleLogout} style={{ marginTop: 12 }} />
      </ScrollView>

      <ConfirmDialog
        visible={confirmLogout}
        title="Keluar dari akun?"
        message="Kamu perlu masuk lagi untuk membuat janji temu."
        confirmLabel="Keluar"
        cancelLabel="Batal"
        icon="log-out-outline"
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  hero: {
    backgroundColor: C.navy,
    alignItems: 'center',
    paddingBottom: 26,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginTop: 20,
    backgroundColor: C.primarySoft,
    borderWidth: 3,
    borderColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: F.headingHeavy, fontSize: 34, color: C.primary },
  name: { fontFamily: F.heading, fontSize: 22, color: C.onNavy, marginTop: 12, paddingHorizontal: 20, textAlign: 'center' },
  sub: { fontFamily: F.regular, fontSize: 13, color: C.onNavyMuted, marginTop: 2 },
  content: { padding: 20, paddingBottom: 40 },
  section: { fontFamily: F.heading, fontSize: 17, color: C.navy, marginBottom: 12 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, paddingHorizontal: 14, ...SHADOW.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.subtle },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: R.sm + 2,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: F.regular, fontSize: 12.5, color: C.muted },
  value: { fontFamily: F.semibold, fontSize: 15, color: C.text, marginTop: 2 },
});
