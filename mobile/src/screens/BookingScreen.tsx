import React, { useEffect, useMemo, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Keyboard, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import Avatar from '../components/Avatar';
import IconTile from '../components/IconTile';
import PressableScale from '../components/PressableScale';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { useApp } from '../context/AppContext';
import { BOOKING_RANGE_DAYS, FULL_SLOTS, TIME_SLOTS, isTodayClosed, unavailableReason } from '../data/doctors';
import { MainScreenProps } from '../navigation/types';
import { C, F, R, SHADOW, TOUCH } from '../theme';
import { DAY_SHORT, dayLabel, formatLongDate, formatTime, MONTH_NAMES, startOfToday, toISODate } from '../utils/date';
import { fail, select, success } from '../utils/haptics';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const CHIP_W = 64;
const CHIP_GAP = 10;

// Jam dibagi pagi dan siang
const SESSIONS = [
  { label: 'Pagi', icon: 'sunny-outline' as const, slots: TIME_SLOTS.filter((t) => Number(t.split(':')[0]) < 12) },
  { label: 'Siang', icon: 'partly-sunny-outline' as const, slots: TIME_SLOTS.filter((t) => Number(t.split(':')[0]) >= 12) },
].filter((s) => s.slots.length > 0);

export default function BookingScreen({ route, navigation }: MainScreenProps<'Booking'>) {
  const { addAppointment, updateAppointment, appointments, findDoctor } = useApp();
  // Kalau ubah jadwal, ambil data janji temu yang lama
  const editing = route.params.appointmentId
    ? appointments.find((a) => a.id === route.params.appointmentId)
    : undefined;
  const insets = useSafeAreaInsets();
  const doctor = findDoctor(route.params.doctorId);
  const stripRef = useRef<ScrollViewInstance>(null);
  // halaman utama, dipakai untuk menggulir ke kolom keluhan saat keyboard muncul
  const pageRef = useRef<ScrollViewInstance>(null);
  const complaintFocused = useRef(false);

  // Kolom keluhan ada di paling bawah. Saat keyboard muncul, gulir ke bawah
  // supaya teks yang sedang diketik tidak tertutup keyboard.
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      if (complaintFocused.current) pageRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  const today = useMemo(startOfToday, []);
  const lastDay = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + BOOKING_RANGE_DAYS);
    return d;
  }, [today]);

  const [date, setDate] = useState<string | null>(editing?.appointment_date ?? null);
  const [time, setTime] = useState<string | null>(editing?.appointment_time ?? null);
  const [complaint, setComplaint] = useState(editing?.complaint ?? '');
  const [complaintError, setComplaintError] = useState('');
  const [modalText, setModalText] = useState<string | null>(null);
  // true saat data sedang dikirim ke server
  const [submitting, setSubmitting] = useState(false);

  // Kalender lengkap (lembar bawah)
  const [sheetOpen, setSheetOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [sheetNotice, setSheetNotice] = useState<string | null>(null);

  // Tanggal praktik dokter untuk pilihan tanggal
  const practiceDates = useMemo(() => {
    if (!doctor) return [] as Date[];
    const list: Date[] = [];
    for (let d = new Date(today); d <= lastDay; d.setDate(d.getDate() + 1)) {
      // skip hari ini kalau jam praktik sudah lewat
      if (d.getTime() === today.getTime() && isTodayClosed()) continue;
      if (unavailableReason(doctor, toISODate(d), d.getDay()) === null) list.push(new Date(d));
    }
    return list;
  }, [doctor, today, lastDay]);

  if (!doctor) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Dokter tidak ditemukan" onBack={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const todayISO = toISODate(today);
  const inRange = (d: Date) => d >= today && d <= lastDay;
  const reasonFor = (d: Date) => unavailableReason(doctor, toISODate(d), d.getDay());
  const isPracticeDay = (d: Date) => reasonFor(d) === null;

  const pickDate = (iso: string) => {
    select();
    setDate(iso);
    setTime(null);
    const i = practiceDates.findIndex((d) => toISODate(d) === iso);
    if (i >= 0) stripRef.current?.scrollTo({ x: Math.max(0, i * (CHIP_W + CHIP_GAP) - 40), animated: true });
  };

  // Pilih dari kalender lengkap
  const handleSheetPick = (d: Date) => {
    if (!inRange(d)) return;
    if (!isPracticeDay(d)) {
      fail();
      setSheetNotice(`${reasonFor(d)} Silakan pilih tanggal lain.`);
      return;
    }
    setSheetNotice(null);
    setSheetOpen(false);
    pickDate(toISODate(d));
  };

  const openSheet = () => {
    const base = date ? new Date(date + 'T00:00:00') : today;
    setMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    setSheetNotice(null);
    setSheetOpen(true);
  };

  // Jam penuh atau sudah lewat tidak bisa dipilih
  const isSlotDisabled = (t: string) => {
    if (FULL_SLOTS.includes(t)) return true;
    if (date === toISODate(new Date())) {
      const [h, m] = t.split(':').map(Number);
      const now = new Date();
      return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
    }
    return false;
  };

  const handleSubmit = async () => {
    if (!date || !time) return;
    if (!complaint.trim()) {
      fail();
      setComplaintError('Keluhan wajib diisi supaya dokter bisa bersiap.');
      return;
    }
    const duplicate = appointments.some(
      (a) => a.id !== editing?.id && a.doctor_id === doctor.id && a.appointment_date === date && (a.status === 'waiting' || a.status === 'called'),
    );
    if (duplicate) {
      fail();
      setModalText(
        `Kamu sudah punya janji temu dengan ${doctor.name} pada ${formatLongDate(date)}. Untuk mengganti jam, buka menu Janji Temu lalu pilih Ubah.`,
      );
      return;
    }
    setSubmitting(true);
    const res = editing
      ? await updateAppointment(editing.id, { appointment_date: date, appointment_time: time, complaint: complaint.trim() })
      : await addAppointment({ doctor_id: doctor.id, appointment_date: date, appointment_time: time, complaint: complaint.trim() });
    setSubmitting(false);
    if (!res.ok) {
      fail();
      setModalText(res.message);
      return;
    }
    success();
    if (editing) {
      navigation.goBack();
      return;
    }
    navigation.navigate('Tabs', { screen: 'JanjiTemu' });
  };

  const canSubmit = date !== null && time !== null;

  // Sel kalender lengkap
  const offset = month.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= lastDay;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FocusStatusBar style="dark" />
      <ScreenHeader
        title={editing ? 'Ubah Jadwal' : 'Buat Janji Temu'}
        subtitle={editing ? `Antrean No. ${editing.queue_number} · ${formatLongDate(editing.appointment_date)}` : undefined}
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView overScrollMode="never"
          ref={pageRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Info dokter */}
          <View style={styles.card}>
            <View style={styles.row}>
              <Avatar name={doctor.name} tone={doctor.id % 2 === 0 ? 'sky' : 'navy'} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.name}>{doctor.name}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Ionicons name="calendar-outline" size={14} color={C.muted} />
                <Text style={styles.infoText}>{dayLabel(doctor.days)}</Text>
              </View>
              <View style={styles.infoItem}>
                <Ionicons name="time-outline" size={14} color={C.muted} />
                <Text style={styles.infoText}>{doctor.hours}</Text>
              </View>
            </View>
          </View>

          {/* Langkah 1: tanggal */}
          <View style={styles.stepRow}>
            <Text style={styles.step}>Pilih tanggal</Text>
            <PressableScale
              onPress={openSheet}
              accessibilityRole="button"
              accessibilityLabel="Lihat kalender lengkap"
              scaleTo={0.95}
              style={styles.calBtn}
            >
              <Ionicons name="calendar-outline" size={16} color={C.link} />
              <Text style={styles.calBtnText}>Kalender</Text>
            </PressableScale>
          </View>

          {/* Pilihan tanggal (scroll ke samping) */}
          <ScrollView overScrollMode="never"
            ref={stripRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={CHIP_W + CHIP_GAP}
            keyboardShouldPersistTaps="handled"
            style={styles.strip}
            contentContainerStyle={styles.stripContent}
          >
            {practiceDates.map((d, i) => {
              const iso = toISODate(d);
              const selected = date === iso;
              const newMonth = i === 0 || d.getMonth() !== practiceDates[i - 1].getMonth();
              return (
                <PressableScale
                  key={iso}
                  haptic={false}
                  onPress={() => pickDate(iso)}
                  scaleTo={0.93}
                  accessibilityRole="button"
                  accessibilityLabel={formatLongDate(iso)}
                  accessibilityState={{ selected }}
                  style={[styles.dateChip, selected && styles.dateChipOn]}
                >
                  <Text style={[styles.dateDay, selected && styles.onDark]}>
                    {iso === todayISO ? 'Hari ini' : DAY_SHORT[d.getDay()]}
                  </Text>
                  <Text style={[styles.dateNum, selected && { color: C.onPrimary }]}>{d.getDate()}</Text>
                  <Text style={[styles.dateMonth, selected && styles.onDark, newMonth && !selected && { color: C.link }]}>
                    {MONTH_SHORT[d.getMonth()]}
                  </Text>
                </PressableScale>
              );
            })}
          </ScrollView>

          <Text style={styles.stripNote}>
            Jadwal dibuka 14 hari ke depan. Tanggal cuti dokter dan hari libur tidak ditampilkan.
          </Text>
          {practiceDates.length === 0 ? (
            <View style={styles.hintBox}>
              <IconTile name="calendar-clear-outline" tone="sky" size={36} />
              <Text style={styles.hintText}>Belum ada jadwal praktik dalam 14 hari ke depan. Coba pilih dokter lain.</Text>
            </View>
          ) : null}

          {/* Langkah 2: jam */}
          <Text style={[styles.step, { marginTop: 24, marginBottom: 12 }]}>Pilih jam</Text>
          {date ? (
            SESSIONS.map((s) => (
              <View key={s.label} style={{ marginBottom: 12 }}>
                <View style={styles.sessionRow}>
                  <Ionicons name={s.icon} size={16} color={C.muted} />
                  <Text style={styles.sessionText}>{s.label}</Text>
                </View>
                <View style={styles.timeWrap}>
                  {s.slots.map((t) => {
                    const disabled = isSlotDisabled(t);
                    const selected = time === t;
                    const full = FULL_SLOTS.includes(t);
                    return (
                      <PressableScale
                        key={t}
                        haptic={false}
                        disabled={disabled}
                        onPress={() => {
                          select();
                          setTime(t);
                        }}
                        scaleTo={disabled ? 1 : 0.94}
                        accessibilityRole="button"
                        accessibilityLabel={`Jam ${formatTime(t)} WIB${full ? ', penuh' : disabled ? ', sudah lewat' : ''}`}
                        accessibilityState={{ selected, disabled }}
                        style={[styles.timeChip, selected && styles.timeChipOn, disabled && styles.timeChipOff]}
                      >
                        <Text style={[styles.timeText, selected && { color: C.onPrimary }, disabled && { color: '#9AA8B6' }]}>
                          {formatTime(t)}
                        </Text>
                        {full ? <Text style={styles.fullText}>Penuh</Text> : null}
                      </PressableScale>
                    );
                  })}
                </View>
              </View>
            ))
          ) : (
            <View style={styles.hintBox}>
              <IconTile name="time-outline" tone="sky" size={36} />
              <Text style={styles.hintText}>Pilih tanggal dulu untuk melihat jam yang tersedia.</Text>
            </View>
          )}

          {/* Langkah 3: keluhan */}
          <Text style={[styles.step, { marginTop: 12, marginBottom: 12 }]}>Keluhan</Text>
          <TextField
            label="Ceritakan keluhanmu"
            placeholder="Contoh: demam sejak 2 hari, batuk"
            multiline
            value={complaint}
            onChangeText={(t) => {
              setComplaint(t);
              if (complaintError) setComplaintError('');
            }}
            error={complaintError}
            maxLength={300}
            onFocus={() => {
              complaintFocused.current = true;
            }}
            onBlur={() => {
              complaintFocused.current = false;
            }}
            // teks makin panjang: tetap tampilkan baris yang sedang diketik
            onContentSizeChange={() => {
              if (complaintFocused.current) pageRef.current?.scrollToEnd({ animated: false });
            }}
          />
        </ScrollView>

        {/* Bagian bawah: jadwal yang dipilih + tombol ajukan */}
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.footerLabel}>Jadwal</Text>
            <Text style={styles.footerValue} numberOfLines={1}>
              {date ? `${formatLongDate(date).replace(/ \d{4}$/, '')}${time ? ` · ${formatTime(time)}` : ''}` : 'Belum dipilih'}
            </Text>
          </View>
          <AppButton
            label={editing ? 'Simpan' : 'Ajukan'}
            icon="arrow-forward"
            iconRight
            disabled={!canSubmit}
            loading={submitting}
            onPress={handleSubmit}
            accessibilityHint={canSubmit ? undefined : 'Pilih tanggal dan jam terlebih dahulu'}
            style={{ paddingHorizontal: 22 }}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Kalender lengkap (lembar bawah) */}
      <Modal transparent visible={sheetOpen} animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setSheetOpen(false)} accessibilityLabel="Tutup kalender" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]} accessibilityViewIsModal>
          <View style={styles.grabber} />
          <View style={styles.monthRow}>
            <PressableScale haptic={false} scaleTo={0.94}
              onPress={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              disabled={!canPrev}
              accessibilityRole="button"
              accessibilityLabel="Bulan sebelumnya"
              style={[styles.monthBtn, !canPrev && { opacity: 0.3 }]}
            >
              <Ionicons name="chevron-back" size={20} color={C.text} />
            </PressableScale>
            <Text style={styles.monthText} accessibilityRole="header">
              {MONTH_NAMES[month.getMonth()]} {month.getFullYear()}
            </Text>
            <PressableScale haptic={false} scaleTo={0.94}
              onPress={() => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
              disabled={!canNext}
              accessibilityRole="button"
              accessibilityLabel="Bulan berikutnya"
              style={[styles.monthBtn, !canNext && { opacity: 0.3 }]}
            >
              <Ionicons name="chevron-forward" size={20} color={C.text} />
            </PressableScale>
          </View>

          <View style={styles.week}>
            {DAY_SHORT.map((h) => (
              <Text key={h} style={styles.calHead}>{h}</Text>
            ))}
          </View>
          <View style={styles.week}>
            {cells.map((d, i) => {
              if (!d) return <View key={`e${i}`} style={styles.calCell} />;
              const iso = toISODate(d);
              const usable = inRange(d);
              const practice = usable && isPracticeDay(d);
              const offDay = usable && !practice && (doctor.days.includes(d.getDay()) || !!reasonFor(d)?.startsWith('Klinik'));
              const selected = date === iso;
              return (
                <View key={iso} style={styles.calCell}>
                  <PressableScale haptic={false} scaleTo={0.94}
                    onPress={() => handleSheetPick(d)}
                    disabled={!usable}
                    accessibilityRole="button"
                        accessibilityLabel={`${formatLongDate(iso)}${practice ? ', tersedia' : ', tidak tersedia'}`}
                    accessibilityState={{ selected, disabled: !usable }}
                    style={[styles.calDay, offDay && !selected && styles.calDayOff, selected && styles.calDayOn]}
                  >
                    <Text
                      style={[
                        styles.calText,
                        !usable && { color: '#C3CCD6' },
                        usable && !practice && { color: '#9AA8B6' },
                        offDay && styles.calOff,
                        practice && { fontFamily: F.semibold, color: C.text },
                        selected && { color: C.onPrimary },
                      ]}
                    >
                      {d.getDate()}
                    </Text>
                    {practice && !selected ? <View style={styles.calDot} /> : null}
                    {iso === todayISO && !selected ? <View style={styles.calToday} /> : null}
                  </PressableScale>
                </View>
              );
            })}
          </View>

          {sheetNotice ? (
            <View style={styles.notice} accessibilityRole="alert">
              <Ionicons name="information-circle" size={18} color={C.skyText} />
              <Text style={styles.noticeText}>{sheetNotice}</Text>
            </View>
          ) : (
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={styles.calDotStatic} />
                <Text style={styles.legendText}>Dokter praktik</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSq, styles.calDayOff]} />
                <Text style={styles.legendText}>Cuti / libur</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSq, { backgroundColor: C.primary }]} />
                <Text style={styles.legendText}>Dipilih</Text>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Modal pemberitahuan */}
      <Modal transparent visible={modalText !== null} animationType="fade" onRequestClose={() => setModalText(null)}>
        <View style={styles.overlay}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <IconTile name="calendar-clear-outline" tone="sky" size={52} style={{ marginBottom: 12 }} />
            <Text style={styles.dialogText}>{modalText}</Text>
            <AppButton label="Mengerti" onPress={() => setModalText(null)} style={{ alignSelf: 'stretch', marginTop: 18 }} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { backgroundColor: C.surface, borderRadius: R.xl, padding: 14, ...SHADOW.card },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontFamily: F.heading, fontSize: 16, color: C.text },
  muted: { fontFamily: F.regular, fontSize: 13, color: C.muted, marginTop: 2 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: C.subtle,
    borderRadius: R.sm + 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginTop: 12,
  },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  infoText: { fontFamily: F.regular, fontSize: 12.5, color: C.text2, flexShrink: 1 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 12 },
  step: { fontFamily: F.heading, fontSize: 17, color: C.navy },
  calBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, minHeight: 36, borderRadius: R.full, backgroundColor: C.sky },
  calBtnText: { fontFamily: F.semibold, fontSize: 13, color: C.link },
  strip: { marginHorizontal: -20 },
  stripContent: { paddingHorizontal: 20, paddingVertical: 6, gap: CHIP_GAP },
  dateChip: {
    width: CHIP_W,
    paddingVertical: 12,
    borderRadius: R.lg,
    backgroundColor: C.surface,
    alignItems: 'center',
    ...SHADOW.card,
  },
  dateChipOn: { backgroundColor: C.primary, ...SHADOW.raised },
  dateDay: { fontFamily: F.medium, fontSize: 11.5, color: C.muted },
  dateNum: { fontFamily: F.headingHeavy, fontSize: 22, color: C.text, marginVertical: 2 },
  dateMonth: { fontFamily: F.medium, fontSize: 11.5, color: C.muted },
  onDark: { color: C.onNavyMuted },
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  sessionText: { fontFamily: F.semibold, fontSize: 13, color: C.text2 },
  timeWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  timeChip: {
    width: '31%',
    minHeight: TOUCH,
    borderRadius: R.md,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOW.card,
  },
  timeChipOn: { backgroundColor: C.primary },
  timeChipOff: { backgroundColor: C.subtle, shadowOpacity: 0, elevation: 0 },
  timeText: { fontFamily: F.semibold, fontSize: 15, color: C.text },
  fullText: { fontFamily: F.regular, fontSize: 11, color: '#9AA8B6' },
  hintBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: R.lg, padding: 12, marginBottom: 12 },
  hintText: { flex: 1, fontFamily: F.regular, fontSize: 13.5, color: C.muted },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: C.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    ...SHADOW.raised,
  },
  footerLabel: { fontFamily: F.regular, fontSize: 12, color: C.muted },
  footerValue: { fontFamily: F.heading, fontSize: 15, color: C.text, marginTop: 2 },
  sheetBackdrop: { flex: 1, backgroundColor: C.overlay },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 18, paddingTop: 10 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, marginBottom: 12 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  monthBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: C.subtle },
  monthText: { fontFamily: F.heading, fontSize: 17, color: C.text },
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  calHead: { width: '14.28%', textAlign: 'center', fontFamily: F.medium, color: C.muted, fontSize: 12, marginBottom: 6 },
  calCell: { width: '14.28%', alignItems: 'center', paddingVertical: 2 },
  calDay: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  calDayOn: { backgroundColor: C.primary },
  calText: { fontFamily: F.regular, fontSize: 15, color: C.text },
  calDot: { position: 'absolute', bottom: 5, width: 5, height: 5, borderRadius: 3, backgroundColor: C.link },
  calToday: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 21, borderWidth: 1.5, borderColor: C.border },
  // Tanggal cuti/libur: lingkaran merah muda, angkanya merah pudar
  calDayOff: { backgroundColor: C.errorSoft },
  calOff: { color: C.error, opacity: 0.55 },
  stripNote: { fontFamily: F.regular, fontSize: 12.5, color: C.muted, marginTop: 8 },
  calDotStatic: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.link },
  legend: { flexDirection: 'row', gap: 18, marginTop: 12, marginBottom: 4, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSq: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontFamily: F.regular, fontSize: 12.5, color: C.muted },
  notice: { flexDirection: 'row', gap: 8, backgroundColor: C.sky, borderRadius: R.md, padding: 12, marginTop: 12, marginBottom: 4 },
  noticeText: { flex: 1, fontFamily: F.medium, fontSize: 13.5, color: C.skyText, lineHeight: 19 },
  overlay: { flex: 1, backgroundColor: C.overlay, alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: { backgroundColor: C.surface, borderRadius: R.xl, padding: 22, alignSelf: 'stretch', alignItems: 'center' },
  dialogText: { fontFamily: F.medium, fontSize: 15, color: C.text, textAlign: 'center', lineHeight: 22 },
});
