import React, { useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Avatar from '../components/Avatar';
import { useApp } from '../context/AppContext';
import {
  DAY_HEADERS,
  DAY_NAMES,
  DAYS_IN_MONTH,
  DISABLED_SLOTS,
  DOCTORS,
  MONTH,
  TIME_SLOTS,
  YEAR,
} from '../data/doctors';
import { C } from '../theme';

export default function BookingScreen({ route, navigation }: any) {
  const { addAppointment } = useApp();
  const { doctorId } = route.params;
  const doctor = DOCTORS.find((d) => d.id === doctorId)!;

  const [date, setDate] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [complaint, setComplaint] = useState<string>('');
  const [showModal, setShowModal] = useState<boolean>(false);

  // Susun sel kalender November 2026
  const offset = new Date(YEAR, MONTH, 1).getDay();
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  const isScheduleDay = (d: number) =>
    doctor.days.includes(new Date(YEAR, MONTH, d).getDay());
  const isAvailable = (d: number) =>
    isScheduleDay(d) && !doctor.blockedDates.includes(d);

  const handlePickDate = (d: number) => {
    if (!isAvailable(d)) {
      setShowModal(true); // "Tanggal tersebut tidak tersedia..."
      return;
    }
    setDate(d);
  };

  const handlePickTime = (t: string) => {
    if (DISABLED_SLOTS.includes(t)) return;
    setTime(t);
  };

  const canSubmit = date !== null && time !== null;

  const handleSubmit = () => {
    if (date === null || time === null) return;
    const dayName = DAY_NAMES[new Date(YEAR, MONTH, date).getDay()];
    addAppointment({
      doctor,
      dateLabel: `${dayName}, ${date} Nov`,
      time: `${time} WIB`,
      complaint,
    });
    navigation.navigate('Main', { screen: 'JanjiTemu' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={{ fontSize: 18 }}>←</Text>
        </TouchableOpacity>

        {/* Info dokter */}
        <View style={[styles.card, { marginTop: 12 }]}>
          <View style={styles.doctorRow}>
            <Avatar name={doctor.name} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.bold}>{doctor.name}</Text>
              <Text style={styles.grey}>{doctor.specialty}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoText}>📅 {doctor.dayLabel}</Text>
            <Text style={styles.infoText}>🕗 {doctor.hours}</Text>
          </View>
        </View>

        {/* Kalender */}
        <View style={[styles.card, { marginTop: 14 }]}>
          <Text style={styles.bold}>November 2026</Text>
          <Text style={[styles.grey, { marginBottom: 10 }]}>Pilih tanggal janji temu</Text>

          <View style={styles.weekRow}>
            {DAY_HEADERS.map((h) => (
              <Text key={h} style={styles.calHead}>{h}</Text>
            ))}
          </View>

          <View style={styles.weekRow}>
            {cells.map((d, index) => (
              <View key={index} style={styles.calCell}>
                {d !== null && (
                  <TouchableOpacity
                    style={[
                      styles.calDay,
                      isScheduleDay(d) && styles.calDayActive,
                      date === d && styles.calDaySelected,
                    ]}
                    onPress={() => handlePickDate(d)}
                  >
                    <Text
                      style={{
                        color: date === d ? C.white : isScheduleDay(d) ? C.text : C.grey,
                        fontWeight: isScheduleDay(d) ? '600' : 'normal',
                      }}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          <Text style={[styles.grey, { marginTop: 8, fontSize: 12 }]}>
            Tanggal yang tersedia: {doctor.dayLabel}
          </Text>
        </View>

        {/* Pilihan jam */}
        <View style={styles.timeWrap}>
          {TIME_SLOTS.map((t) => {
            const disabled = DISABLED_SLOTS.includes(t);
            const selected = time === t;
            return (
              <TouchableOpacity
                key={t}
                disabled={disabled}
                style={[
                  styles.timeChip,
                  selected && { backgroundColor: C.green },
                  disabled && { opacity: 0.45 },
                ]}
                onPress={() => handlePickTime(t)}
              >
                <Text style={{ color: selected ? C.white : C.text, fontWeight: '600' }}>
                  🕗 {t} WIB
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Keluhan */}
        <View style={[styles.card, { marginTop: 14 }]}>
          <Text style={[styles.bold, { marginBottom: 8 }]}>Keluhan</Text>
          <TextInput
            style={styles.textArea}
            multiline
            placeholder="Tulis keluhan kamu..."
            placeholderTextColor={C.grey}
            value={complaint}
            onChangeText={(text) => setComplaint(text)}
          />
        </View>

        {/* Tombol ajukan */}
        <View style={[styles.card, { marginTop: 14 }]}>
          <Text style={styles.h2}>Atur Jadwal Sehatmu.</Text>
          <Text style={[styles.grey, { marginBottom: 12 }]}>
            Temukan Dokter Pilihan dan Atur Pertemuan dengan Mudah.
          </Text>
          <TouchableOpacity
            style={[styles.button, !canSubmit && { opacity: 0.45 }]}
            disabled={!canSubmit}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Ajukan janji temu →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Pop-up tanggal tidak tersedia */}
      <Modal
        transparent
        visible={showModal}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogText}>
              Tanggal tersebut tidak tersedia, mohon pilih tanggal lain.
            </Text>
            <TouchableOpacity
              style={[styles.button, { marginTop: 16 }]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.buttonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.greenBg },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { backgroundColor: C.white, borderRadius: 16, padding: 14 },
  doctorRow: { flexDirection: 'row', alignItems: 'center' },
  bold: { fontSize: 15, fontWeight: 'bold', color: C.text },
  grey: { fontSize: 13, color: C.grey },
  h2: { fontSize: 18, fontWeight: 'bold', color: C.green, marginBottom: 4 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: C.greenBg,
    borderRadius: 10,
    padding: 8,
    marginTop: 12,
  },
  infoText: { fontSize: 12, color: C.text },
  weekRow: { flexDirection: 'row', flexWrap: 'wrap' },
  calHead: { width: '14.28%', textAlign: 'center', color: C.grey, fontSize: 12, marginBottom: 6 },
  calCell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  calDay: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  calDayActive: { backgroundColor: C.greenSoft },
  calDaySelected: { backgroundColor: C.green },
  timeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 14,
  },
  timeChip: {
    backgroundColor: C.greenSoft,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    margin: 5,
  },
  textArea: {
    backgroundColor: C.greenBg,
    borderRadius: 12,
    minHeight: 80,
    padding: 12,
    textAlignVertical: 'top',
    color: C.text,
  },
  button: {
    backgroundColor: C.green,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: { color: C.white, fontWeight: 'bold', fontSize: 15 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  dialog: { backgroundColor: C.white, borderRadius: 18, padding: 22, alignSelf: 'stretch' },
  dialogText: { textAlign: 'center', fontSize: 16, fontWeight: '600', color: C.text },
});
