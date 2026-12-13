import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Avatar from '../components/Avatar';
import { useApp } from '../context/AppContext';
import { C } from '../theme';

export default function AppointmentScreen() {
  const { appointment } = useApp();

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20 }}>
        <Text style={styles.section}>Kunjungan kamu berikutnya</Text>

        {appointment ? (
          <View style={styles.card}>
            <View style={styles.top}>
              <Avatar name={appointment.doctor.name} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.bold}>{appointment.doctor.name}</Text>
                <Text style={styles.grey}>{appointment.doctor.specialty}</Text>
              </View>
              <Text style={styles.bold}>Nomor Antrean {appointment.queue}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoText}>📅 {appointment.dateLabel}</Text>
              <Text style={styles.infoText}>🕗 {appointment.time}</Text>
            </View>

            <View style={styles.bottom}>
              <Text style={styles.grey}>📍 MediCare - Sumatra</Text>
              <Text style={styles.status}>• {appointment.status}</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.grey}>
            Belum ada janji temu. Cari dokter di Beranda untuk membuat janji.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  section: { fontSize: 16, fontWeight: 'bold', color: C.blueDark, marginBottom: 12 },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E3EEF3',
  },
  top: { flexDirection: 'row', alignItems: 'center' },
  bold: { fontSize: 14, fontWeight: 'bold', color: C.text },
  grey: { fontSize: 13, color: C.grey },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: C.greenBg,
    borderRadius: 10,
    padding: 8,
    marginTop: 12,
  },
  infoText: { fontSize: 12, color: C.text },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  status: { color: C.green, fontWeight: '600', fontSize: 12 },
});
