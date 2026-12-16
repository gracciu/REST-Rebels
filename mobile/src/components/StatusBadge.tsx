import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppointmentStatus } from '../types';
import { F, R, STATUS } from '../theme';

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  const s = STATUS[status];
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]} accessibilityLabel={`Status ${s.label}`}>
      <View style={[styles.dot, { backgroundColor: s.fg }]} />
      <Text style={[styles.text, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: R.full,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontFamily: F.semibold, fontSize: 12 },
});
