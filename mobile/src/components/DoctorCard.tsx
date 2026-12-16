import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { Doctor } from '../types';
import { C, F, R, SHADOW } from '../theme';
import { DAY_SHORT } from '../utils/date';
import Avatar from './Avatar';
import PressableScale from './PressableScale';

interface Props {
  doctor: Doctor;
  onPress: () => void;
  // label jadwal terdekat
  nextLabel?: string;
  // true kalau dokter belum ada jadwal
  unavailable?: boolean;
}

export default function DoctorCard({ doctor, onPress, nextLabel, unavailable = false }: Props) {
  const days = [...doctor.days].sort((a, b) => a - b);
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${doctor.name}.${nextLabel ? ` ${nextLabel}.` : ''} Praktik ${days.map((d) => DAY_SHORT[d]).join(', ')}, ${doctor.hours}`}
      accessibilityHint="Buka jadwal dan buat janji temu"
      style={(pressed) => [styles.card, pressed && { backgroundColor: C.subtle }]}
    >
      <View style={styles.top}>
        <Avatar name={doctor.name} size={44} tone={doctor.id % 2 === 0 ? 'sky' : 'navy'} />
        <View style={styles.info}>
          <Text style={styles.name}>{doctor.name}</Text>
          {nextLabel ? (
            <View style={[styles.next, unavailable && styles.nextOff]}>
              <Ionicons name={unavailable ? 'calendar-clear-outline' : 'calendar-outline'} size={12} color={unavailable ? C.muted : C.skyText} />
              <Text style={[styles.nextText, unavailable && { color: C.muted }]}>{nextLabel}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.arrow}>
          <Ionicons name="chevron-forward" size={18} color={C.primary} />
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.days}>
          {[1, 2, 3, 4, 5, 6].map((d) => {
            const on = days.includes(d);
            return (
              <View key={d} style={[styles.day, on && styles.dayOn]}>
                <Text style={[styles.dayText, on && styles.dayTextOn]}>{DAY_SHORT[d]}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.hours}>
          <Ionicons name="time-outline" size={14} color={C.muted} />
          <Text style={styles.hoursText}>{doctor.hours.replace(' WIB', '')}</Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: R.xl, padding: 12, paddingHorizontal: 14, ...SHADOW.card },
  top: { flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontFamily: F.heading, fontSize: 16, color: C.text },
  arrow: {
    width: 34,
    height: 34,
    borderRadius: R.full,
    backgroundColor: C.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.subtle,
  },
  days: { flexDirection: 'row', gap: 4 },
  day: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  dayOn: { backgroundColor: C.sky },
  dayText: { fontFamily: F.medium, fontSize: 11, color: '#9AA8B6' },
  dayTextOn: { color: C.skyText, fontFamily: F.semibold },
  next: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: R.full, backgroundColor: C.sky },
  nextOff: { backgroundColor: C.subtle },
  nextText: { fontFamily: F.semibold, fontSize: 11.5, color: C.skyText },
  hours: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hoursText: { fontFamily: F.medium, fontSize: 12, color: C.text2 },
});
