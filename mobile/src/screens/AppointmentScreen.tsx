import React, { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { SectionList, StyleSheet, Text, View, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import PressableScale from '../components/PressableScale';
import ConfirmDialog from '../components/ConfirmDialog';
import Avatar from '../components/Avatar';
import ScreenHeader from '../components/ScreenHeader';
import StatusBadge from '../components/StatusBadge';
import ErrorNote from '../components/ErrorNote';
import { useApp } from '../context/AppContext';
import useRefresh from '../hooks/useRefresh';
import { MainNavigation } from '../navigation/types';
import { Appointment } from '../types';
import { C, F, R, SHADOW } from '../theme';
import { formatLongDate, formatTime } from '../utils/date';

const byDate = (a: Appointment, b: Appointment) =>
  (a.appointment_date + a.appointment_time).localeCompare(b.appointment_date + b.appointment_time);

export default function AppointmentScreen() {
  const navigation = useNavigation<MainNavigation>();
  const { appointments, appointmentsError, cancelAppointment, findDoctor, doctors, doctorsError } = useApp();
  const { refreshing, onRefresh } = useRefresh();
  const tabBarHeight = useBottomTabBarHeight();

  const active = appointments.filter((a) => a.status === 'waiting' || a.status === 'called').sort(byDate);
  const history = appointments.filter((a) => a.status === 'done' || a.status === 'cancelled').sort(byDate).reverse();
  const sections = [
    ...(active.length ? [{ title: 'Akan datang', data: active }] : []),
    ...(history.length ? [{ title: 'Riwayat', data: history }] : []),
  ];

  // janji temu yang sedang dikonfirmasi untuk dibatalkan
  const [toCancel, setToCancel] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const cancelDoctor = toCancel ? findDoctor(toCancel.doctor_id) : undefined;

  const confirmCancel = (a: Appointment) => {
    setCancelError('');
    setToCancel(a);
  };

  const closeCancel = () => {
    if (cancelling) return;
    setToCancel(null);
    setCancelError('');
  };

  const handleCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    const res = await cancelAppointment(toCancel.id);
    setCancelling(false);
    if (!res.ok) {
      setCancelError(res.message);
      return;
    }
    setToCancel(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FocusStatusBar style="dark" />
      <ScreenHeader
        title="Janji Temu"
        subtitle="Jadwal kunjunganmu ke dokter."
        right={
          <PressableScale
            onPress={() => navigation.navigate('DoctorList')}
            accessibilityRole="button"
            accessibilityLabel="Buat janji temu baru"
            accessibilityHint="Pilih dokter untuk membuat janji temu baru"
            style={(pressed) => [styles.newBtn, pressed && { backgroundColor: C.primaryPressed }]}
          >
            <View style={styles.newIcon}>
              <Ionicons name="add" size={20} color={C.primary} />
            </View>
            <Text style={styles.newText}>Buat janji</Text>
          </PressableScale>
        }
      />

      <SectionList overScrollMode="never"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[C.primary]}
            tintColor={C.primary}
          />
        }
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={[styles.list, { paddingBottom: tabBarHeight + 24 }]}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={<ErrorNote message={appointmentsError} onRetry={onRefresh} />}
        renderSectionHeader={({ section }) => <Text style={styles.section}>{section.title}</Text>}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="calendar-outline" size={32} color={C.primary} />
            </View>
            <Text style={styles.emptyTitle}>Belum ada janji temu</Text>
            <Text style={styles.emptyText}>Cari dokter, pilih tanggal dan jam, lalu ajukan janji temu.</Text>
            <AppButton
              label="Cari dokter"
              icon="search"
              onPress={() => navigation.navigate('DoctorList')}
              style={{ alignSelf: 'stretch', marginTop: 18 }}
            />
          </View>
        }
        renderItem={({ item }) => {
          const doctor = findDoctor(item.doctor_id);
          const isActive = item.status === 'waiting' || item.status === 'called';
          // dokter sudah dihapus admin (data dokter berhasil dimuat tapi tidak ada)
          const removed = !doctor && !doctorsError && doctors.length > 0;
          return (
            <View style={[styles.card, !isActive && styles.cardPast]}>
              <View style={styles.top}>
                <Avatar name={doctor?.name ?? '?'} size={44} tone={item.doctor_id % 2 === 0 ? 'sky' : 'navy'} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{doctor?.name ?? (removed ? 'Dokter tidak tersedia' : 'Dokter')}</Text>
                  {removed ? <Text style={styles.muted}>Sudah tidak praktik di klinik</Text> : null}
                </View>
                <View style={styles.queue} accessibilityLabel={`Nomor antrean ${item.queue_number}`}>
                  <Text style={styles.queueLabel}>Antrean</Text>
                  <Text style={styles.queueNo}>{item.queue_number}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <View style={styles.infoItem}>
                  <Ionicons name="calendar-outline" size={15} color={C.muted} />
                  <Text style={styles.infoText}>{formatLongDate(item.appointment_date)}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Ionicons name="time-outline" size={15} color={C.muted} />
                  <Text style={styles.infoText}>{formatTime(item.appointment_time)} WIB</Text>
                </View>
              </View>

              <View style={styles.complaint}>
                <Text style={styles.complaintLabel}>Keluhan</Text>
                <Text style={styles.complaintText}>{item.complaint}</Text>
              </View>

              {removed && isActive ? (
                <View style={styles.warn}>
                  <Ionicons name="alert-circle-outline" size={16} color={C.error} />
                  <Text style={styles.warnText}>Dokter ini sudah tidak praktik. Silakan batalkan lalu buat janji dengan dokter lain.</Text>
                </View>
              ) : null}

              <View style={styles.bottom}>
                <StatusBadge status={item.status} />
                {item.status === 'waiting' ? (
                  <View style={styles.actions}>
                    {removed ? null : (
                      <AppButton
                        label="Ubah"
                        variant="outline"
                        onPress={() => navigation.navigate('Booking', { doctorId: item.doctor_id, appointmentId: item.id })}
                        style={styles.cancelBtn}
                      />
                    )}
                    <AppButton
                      label="Batalkan"
                      variant="danger"
                      onPress={() => confirmCancel(item)}
                      style={styles.cancelBtn}
                    />
                  </View>
                ) : null}
              </View>
            </View>
          );
        }}
      />

      <ConfirmDialog
        visible={toCancel !== null}
        title="Batalkan janji temu?"
        message={
          toCancel
            ? `Janji temu dengan ${cancelDoctor?.name ?? 'dokter'} pada ${formatLongDate(toCancel.appointment_date)} pukul ${formatTime(toCancel.appointment_time)} WIB akan dibatalkan.`
            : ''
        }
        confirmLabel="Ya, batalkan"
        icon="close-circle-outline"
        loading={cancelling}
        error={cancelError}
        onConfirm={handleCancel}
        onCancel={closeCancel}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  list: { paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1 },
  section: { fontFamily: F.heading, fontSize: 17, color: C.navy, marginTop: 8, marginBottom: 12 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, padding: 14, ...SHADOW.card },
  warn: { flexDirection: 'row', gap: 8, marginTop: 12, padding: 10, borderRadius: R.md, backgroundColor: C.errorSoft },
  warnText: { flex: 1, fontFamily: F.medium, fontSize: 12.5, color: C.error, lineHeight: 18 },
  cardPast: { backgroundColor: C.subtle, shadowOpacity: 0, elevation: 0 },
  top: { flexDirection: 'row', alignItems: 'center' },
  name: { fontFamily: F.heading, fontSize: 16, color: C.text },
  muted: { fontFamily: F.regular, fontSize: 13, color: C.muted, marginTop: 2 },
  queue: { backgroundColor: C.primarySoft, borderRadius: R.md, paddingVertical: 6, paddingHorizontal: 12, alignItems: 'center' },
  queueLabel: { fontFamily: F.regular, fontSize: 11, color: C.primary },
  queueNo: { fontFamily: F.headingHeavy, fontSize: 20, color: C.primary },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    backgroundColor: C.subtle,
    borderRadius: R.sm + 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 12,
  },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontFamily: F.medium, fontSize: 13, color: C.text2 },
  complaint: { marginTop: 12 },
  complaintLabel: { fontFamily: F.semibold, fontSize: 12, color: C.muted },
  complaintText: { fontFamily: F.regular, fontSize: 14, color: C.text, marginTop: 2 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  cancelBtn: { minHeight: 40, paddingHorizontal: 14 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: 22,
    backgroundColor: C.primary,
    ...SHADOW.raised,
  },
  newIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newText: { fontFamily: F.semibold, fontSize: 14, color: C.onPrimary },
  actions: { flexDirection: 'row', gap: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 12 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontFamily: F.heading, fontSize: 18, color: C.navy, marginTop: 16 },
  emptyText: { fontFamily: F.regular, fontSize: 14, color: C.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 },
});
