import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Modal, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppButton from './AppButton';
import PressableScale from './PressableScale';
import TextField from './TextField';
import { C, F, R } from '../theme';
import { MONTH_NAMES, parseBirthInput } from '../utils/date';
import { select } from '../utils/haptics';

interface Props {
  value: string; // DD/MM/YYYY
  onChangeText: (text: string) => void;
  error?: string;
}

const ROW = 44; // tinggi satu baris roda
const VISIBLE = 5; // jumlah baris yang terlihat
const YEAR_SPAN = 100; // tahun bisa dipilih sampai 100 tahun ke belakang

// Date jadi teks DD/MM/YYYY
const toText = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

// Satu kolom roda gulir
function Wheel({ items, index, onChange, label }: { items: string[]; index: number; onChange: (i: number) => void; label: string }) {
  const ref = useRef<ScrollViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef(index);

  // kalau index diubah dari luar (misal tanggal 31 jadi 30), gulung ke posisi baru
  useEffect(() => {
    if (index !== current.current) {
      current.current = index;
      ref.current?.scrollTo({ y: index * ROW, animated: true });
    }
  }, [index]);

  // tunggu gulungan berhenti, lalu ambil baris yang ada di tengah
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const i = Math.max(0, Math.min(items.length - 1, Math.round(y / ROW)));
      ref.current?.scrollTo({ y: i * ROW, animated: true });
      if (i !== current.current) {
        current.current = i;
        select();
        onChange(i);
      }
    }, 120);
  };

  return (
    <View style={styles.wheel} accessibilityLabel={`${label}: ${items[index]}`}>
      <ScrollView
        ref={ref}
        onLayout={() => ref.current?.scrollTo({ y: index * ROW, animated: false })}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        snapToInterval={ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        nestedScrollEnabled
        contentContainerStyle={{ paddingVertical: ROW * Math.floor(VISIBLE / 2) }}
      >
        {items.map((t, i) => (
          <Pressable key={t} style={styles.row} onPress={() => ref.current?.scrollTo({ y: i * ROW, animated: true })}>
            <Text style={[styles.rowText, i === index && styles.rowTextOn]}>{t}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// Input tanggal lahir: bisa diketik atau dipilih lewat roda gulir
export default function BirthDateField({ value, onChangeText, error }: Props) {
  const insets = useSafeAreaInsets();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstYear = today.getFullYear() - YEAR_SPAN;
  const years = Array.from({ length: YEAR_SPAN + 1 }, (_, i) => firstYear + i);

  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(today.getDate());
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  const openPicker = () => {
    Keyboard.dismiss();
    // mulai dari tanggal yang sudah diisi, kalau belum dari tanggal hari ini
    const iso = parseBirthInput(value);
    const start = iso ? new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) : today;
    setDay(start.getDate());
    setMonth(start.getMonth());
    setYear(Math.max(firstYear, start.getFullYear()));
    setOpen(true);
  };

  // tanggal disesuaikan: tidak lewat dari jumlah hari di bulan itu dan tidak lewat dari hari ini
  const fix = (d: number, m: number, y: number) => {
    let date = new Date(y, m, Math.min(d, daysIn(y, m)));
    if (date > today) date = new Date(today);
    setDay(date.getDate());
    setMonth(date.getMonth());
    setYear(date.getFullYear());
  };

  const days = Array.from({ length: daysIn(year, month) }, (_, i) => String(i + 1));

  return (
    <>
      <TextField
        label="Tanggal lahir"
        icon="calendar-outline"
        placeholder="DD/MM/YYYY"
        keyboardType="number-pad"
        maxLength={10}
        value={value}
        onChangeText={onChangeText}
        error={error}
        right={
          <PressableScale
            onPress={openPicker}
            hitSlop={10}
            style={styles.pickBtn}
            accessibilityRole="button"
            accessibilityLabel="Pilih tanggal lahir"
          >
            <Text style={styles.pickText}>Pilih</Text>
          </PressableScale>
        }
      />

      <Modal transparent visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]} accessibilityViewIsModal>
          <View style={styles.grabber} />
          <Text style={styles.title}>Tanggal lahir</Text>
          <Text style={styles.subtitle}>
            {day} {MONTH_NAMES[month]} {year}
          </Text>

          {/* Roda: tanggal, bulan, tahun */}
          <View style={styles.wheels}>
            {/* garis sorot di baris tengah */}
            <View style={styles.band} pointerEvents="none" />
            <View style={{ flex: 0.8 }}>
              <Wheel label="Tanggal" items={days} index={day - 1} onChange={(i) => fix(i + 1, month, year)} />
            </View>
            <View style={{ flex: 1.5 }}>
              <Wheel label="Bulan" items={MONTH_NAMES} index={month} onChange={(i) => fix(day, i, year)} />
            </View>
            <View style={{ flex: 1 }}>
              <Wheel label="Tahun" items={years.map(String)} index={year - firstYear} onChange={(i) => fix(day, month, firstYear + i)} />
            </View>
          </View>

          <View style={styles.actions}>
            <AppButton label="Batal" variant="outline" onPress={() => setOpen(false)} style={{ flex: 1 }} />
            <AppButton
              label="Simpan"
              onPress={() => {
                onChangeText(toText(new Date(year, month, day)));
                setOpen(false);
              }}
              style={{ flex: 1.4 }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // tombol "Pilih" di kanan input, dibuat kalem
  pickBtn: { paddingHorizontal: 8, paddingVertical: 6, marginRight: -4 },
  pickText: { fontFamily: F.semibold, fontSize: 14, color: C.link },
  backdrop: { flex: 1, backgroundColor: C.overlay },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 18, paddingTop: 10 },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, marginBottom: 12 },
  title: { fontFamily: F.medium, fontSize: 13, color: C.muted, textAlign: 'center' },
  subtitle: { fontFamily: F.heading, fontSize: 20, color: C.text, textAlign: 'center', marginTop: 2, marginBottom: 8 },
  wheels: { flexDirection: 'row', height: ROW * VISIBLE, gap: 6 },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: ROW * Math.floor(VISIBLE / 2),
    height: ROW,
    borderRadius: R.md,
    backgroundColor: C.primarySoft,
  },
  wheel: { height: ROW * VISIBLE },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  rowText: { fontFamily: F.regular, fontSize: 16, color: '#9AA8B6' },
  rowTextOn: { fontFamily: F.semibold, fontSize: 17, color: C.primary },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
});
