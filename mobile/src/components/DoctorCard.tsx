import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Doctor } from '../types';
import { C } from '../theme';
import Avatar from './Avatar';

interface Props {
  doctor: Doctor;
  onPress: () => void;
}

export default function DoctorCard({ doctor, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.top}>
        <Avatar name={doctor.name} />
        <View style={styles.info}>
          <Text style={styles.name}>{doctor.name}</Text>
          <Text style={styles.specialty}>{doctor.specialty}</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.infoText}>📅 {doctor.dayLabel}</Text>
        <Text style={styles.infoText}>🕗 {doctor.hours}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E3EEF3',
  },
  top: { flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: 'bold', color: C.text },
  specialty: { fontSize: 13, color: C.grey },
  arrow: { color: C.green, fontSize: 22 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: C.greenBg,
    borderRadius: 10,
    padding: 8,
    marginTop: 12,
  },
  infoText: { fontSize: 12, color: C.text },
});
