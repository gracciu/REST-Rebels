import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { C, F } from '../theme';

// Pesan error di bawah input
export default function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.row} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={14} color={C.error} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  text: { flex: 1, fontFamily: F.regular, fontSize: 13, color: C.error },
});
