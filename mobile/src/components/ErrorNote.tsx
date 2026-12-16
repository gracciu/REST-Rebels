import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import PressableScale from './PressableScale';
import { C, F, R } from '../theme';

// Kotak pesan kalau data dari API gagal diambil
export default function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={20} color={C.error} />
      <Text style={styles.text}>{message}</Text>
      {onRetry ? (
        <PressableScale onPress={onRetry} accessibilityRole="button" style={styles.retry}>
          <Text style={styles.retryText}>Coba lagi</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: R.md, backgroundColor: C.errorSoft, marginBottom: 12 },
  text: { flex: 1, fontFamily: F.medium, fontSize: 13, color: C.error, lineHeight: 18 },
  retry: { paddingHorizontal: 10, paddingVertical: 8 },
  retryText: { fontFamily: F.semibold, fontSize: 13, color: C.primary },
});
