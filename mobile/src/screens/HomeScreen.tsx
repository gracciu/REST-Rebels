import React, { useRef } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Animated, Image, StyleSheet, Text, View, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import DoctorCard from '../components/DoctorCard';
import IconTile, { IconTone } from '../components/IconTile';
import PressableScale from '../components/PressableScale';
import StatusBadge from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import useRefresh from '../hooks/useRefresh';
import ErrorNote from '../components/ErrorNote';
import { nextSchedule } from '../data/doctors';
import { MainNavigation } from '../navigation/types';
import { Doctor } from '../types';
import { C, F, R, SHADOW } from '../theme';
import { formatLongDate, formatTime, greeting } from '../utils/date';

type Action = { key: string; label: string; icon: keyof typeof Ionicons.glyphMap; tone: IconTone; onPress: () => void };

export default function HomeScreen() {
  const navigation = useNavigation<MainNavigation>();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { user, appointments, doctors, doctorsError, findDoctor } = useApp();
  const firstName = user?.name.split(' ')[0] ?? '';
  // Ambil 3 dokter dengan jadwal terdekat
  const recommended = [...doctors]
    .sort((a, b) => (nextSchedule(a).date?.getTime() ?? Infinity) - (nextSchedule(b).date?.getTime() ?? Infinity))
    .slice(0, 3);

  // Janji temu berikutnya
  const next = appointments
    .filter((a) => a.status === 'waiting' || a.status === 'called')
    .sort((a, b) => (a.appointment_date + a.appointment_time).localeCompare(b.appointment_date + b.appointment_time))[0];
  // nama dokter, kalau dokternya sudah dihapus admin tampilkan keterangan
  const nextDoctorName = next ? findDoctor(next.doctor_id)?.name ?? 'Dokter tidak tersedia' : '';

  const { refreshing, onRefresh } = useRefresh();

  // Animasi header saat di-scroll
  const scrollY = useRef(new Animated.Value(0)).current;
  const barOpacity = scrollY.interpolate({ inputRange: [60, 100], outputRange: [0, 1], extrapolate: 'clamp' });
  const heroFade = scrollY.interpolate({ inputRange: [0, 70], outputRange: [1, 0], extrapolate: 'clamp' });

  const actions: Action[] = [
    { key: 'cari', label: 'Cari dokter', icon: 'search', tone: 'solid', onPress: () => navigation.navigate('DoctorList') },
    { key: 'janji', label: 'Janji temu', icon: 'calendar', tone: 'sky', onPress: () => navigation.navigate('Tabs', { screen: 'JanjiTemu' }) },
    { key: 'profil', label: 'Profil', icon: 'person', tone: 'navy', onPress: () => navigation.navigate('Tabs', { screen: 'Profil' }) },
  ];

  const header = (
    <View>
      {/* Header sapaan */}
      <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <Animated.View style={{ opacity: heroFade }}>
          <View style={styles.brand}>
            <Image source={require('../../assets/logo-tile.png')} style={styles.brandLogo} />
            <Text style={styles.brandText}>MediCare</Text>
          </View>
          <Text style={styles.hello} accessibilityRole="header">
            {greeting()},{'\n'}
            {firstName}
          </Text>
          <Text style={styles.helloSub}>Semoga sehat selalu hari ini.</Text>
        </Animated.View>
      </View>

      {/* Menu cepat */}
      <View style={styles.actions}>
        {actions.map((a) => (
          <PressableScale
            key={a.key}
            onPress={a.onPress}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            scaleTo={0.94}
            style={styles.action}
          >
            <IconTile name={a.icon} tone={a.tone} size={48} />
            <Text style={styles.actionText}>{a.label}</Text>
          </PressableScale>
        ))}
      </View>

      <View style={styles.body}>
        {next ? (
          <>
            <Text style={styles.section}>Janji temu berikutnya</Text>
            <PressableScale
              onPress={() => navigation.navigate('Tabs', { screen: 'JanjiTemu' })}
              accessibilityRole="button"
              accessibilityLabel={`Janji temu dengan ${nextDoctorName}, ${formatLongDate(next.appointment_date)} pukul ${formatTime(next.appointment_time)}, nomor antrean ${next.queue_number}`}
              style={styles.nextCard}
            >
              <View style={styles.nextTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nextDoctor}>{nextDoctorName}</Text>
                  <View style={styles.nextMetaRow}>
                    <Ionicons name="calendar-outline" size={14} color={C.accent} />
                    <Text style={styles.nextMeta}>{formatLongDate(next.appointment_date)}</Text>
                  </View>
                  <View style={styles.nextMetaRow}>
                    <Ionicons name="time-outline" size={14} color={C.accent} />
                    <Text style={styles.nextMeta}>{formatTime(next.appointment_time)} WIB</Text>
                  </View>
                </View>
                <View style={styles.queue}>
                  <Text style={styles.queueLabel}>Antrean</Text>
                  <Text style={styles.queueNo}>{next.queue_number}</Text>
                </View>
              </View>
              <StatusBadge status={next.status} />
            </PressableScale>
          </>
        ) : (
          <PressableScale
            onPress={() => navigation.navigate('DoctorList')}
            accessibilityRole="button"
            accessibilityLabel="Belum ada janji temu. Buat janji temu"
            style={styles.emptyCard}
          >
            <IconTile name="calendar-clear-outline" tone="sky" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.emptyTitle}>Belum ada janji temu</Text>
              <Text style={styles.emptyText}>Pilih dokter dan atur jadwal kunjunganmu.</Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={C.link} />
          </PressableScale>
        )}

        <View style={styles.sectionRow}>
          <Text style={styles.section}>Dokter rekomendasi</Text>
          <PressableScale
            onPress={() => navigation.navigate('DoctorList')}
            accessibilityRole="link"
            hitSlop={10}
            scaleTo={0.95}
            style={styles.seeAll}
          >
            <Text style={styles.seeAllText}>Lihat semua</Text>
          </PressableScale>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FocusStatusBar style="light" />
      {/* Background navy di belakang header, supaya saat ditarik ke bawah tidak ada celah putih */}
      <View style={styles.pullBg} />

      <Animated.FlatList<Doctor> overScrollMode="never"
        data={recommended}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 20 }}>
            <ErrorNote message={doctorsError} onRetry={onRefresh} />
          </View>
        }
        contentContainerStyle={{ paddingBottom: tabBarHeight + 24 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <DoctorCard
              doctor={item}
              nextLabel={nextSchedule(item).label}
              unavailable={!nextSchedule(item).date}
              onPress={() => navigation.navigate('Booking', { doctorId: item.id })}
            />
          </View>
        )}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[C.primary]}
            tintColor={C.primary}
            progressViewOffset={insets.top}
          />
        }
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      />

      {/* Header kecil saat di-scroll */}
      <Animated.View
        pointerEvents="none"
        style={[styles.compactBar, { paddingTop: insets.top + 8, opacity: barOpacity }]}
      >
        <Image source={require('../../assets/logo-tile.png')} style={{ width: 24, height: 24 }} />
        <Text style={styles.compactText}>Halo, {firstName}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  pullBg: { position: 'absolute', top: 0, left: 0, right: 0, height: 200, backgroundColor: C.navy },
  hero: {
    backgroundColor: C.navy,
    paddingHorizontal: 20,
    paddingBottom: 64,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandLogo: { width: 30, height: 30 },
  brandText: { fontFamily: F.headingHeavy, fontSize: 16, color: C.onNavy },
  hello: { fontFamily: F.heading, fontSize: 26, lineHeight: 34, color: C.onNavy, marginTop: 20 },
  helloSub: { fontFamily: F.regular, fontSize: 14, color: C.onNavyMuted, marginTop: 6 },
  actions: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: -40,
    backgroundColor: C.surface,
    borderRadius: R.xl,
    paddingVertical: 14,
    ...SHADOW.raised,
  },
  action: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 4 },
  actionText: { fontFamily: F.semibold, fontSize: 12.5, color: C.text },
  body: { paddingHorizontal: 20 },
  section: { fontFamily: F.heading, fontSize: 17, color: C.navy, marginTop: 24, marginBottom: 12 },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  seeAll: { paddingVertical: 6, paddingLeft: 12 },
  seeAllText: { fontFamily: F.semibold, fontSize: 13.5, color: C.link },
  nextCard: { backgroundColor: C.primary, borderRadius: R.xl, padding: 16, gap: 12, ...SHADOW.raised },
  nextTop: { flexDirection: 'row', alignItems: 'center' },
  nextDoctor: { fontFamily: F.heading, fontSize: 17, color: C.onPrimary, marginBottom: 6 },
  nextMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  nextMeta: { fontFamily: F.regular, fontSize: 13, color: C.onNavyMuted },
  queue: {
    backgroundColor: 'rgba(125,211,252,0.14)',
    borderRadius: R.lg,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  queueLabel: { fontFamily: F.regular, fontSize: 11, color: C.onNavyMuted },
  queueNo: { fontFamily: F.headingHeavy, fontSize: 26, color: C.accent },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
    backgroundColor: C.surface,
    borderRadius: R.xl,
    padding: 14,
    ...SHADOW.card,
  },
  emptyTitle: { fontFamily: F.heading, fontSize: 15, color: C.text },
  emptyText: { fontFamily: F.regular, fontSize: 13, color: C.muted, marginTop: 2 },
  compactBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: C.navy,
    ...SHADOW.card,
  },
  compactText: { fontFamily: F.heading, fontSize: 16, color: C.onNavy },
});
