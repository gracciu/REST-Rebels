import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import { C, F, R } from '../theme';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  // pesan jika aksi gagal (misalnya server tidak dapat dihubungi)
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Kotak konfirmasi untuk aksi yang tidak bisa dibatalkan (batalkan janji temu, keluar akun).
// Dipakai sebagai pengganti Alert.alert karena Alert tidak muncul di versi web.
export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Tidak',
  icon = 'alert-circle-outline',
  loading = false,
  error,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={loading ? undefined : onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.icon}>
            <Ionicons name={icon} size={28} color={C.error} />
          </View>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          <Text style={styles.message}>{message}</Text>
          {error ? (
            <Text style={styles.error} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <AppButton label={cancelLabel} variant="outline" onPress={onCancel} disabled={loading} style={styles.btn} />
            <AppButton label={confirmLabel} variant="danger" onPress={onConfirm} loading={loading} style={styles.btn} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: C.overlay, alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: { backgroundColor: C.surface, borderRadius: R.xl, padding: 22, alignSelf: 'stretch', alignItems: 'center' },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: C.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontFamily: F.heading, fontSize: 17, color: C.text, textAlign: 'center' },
  message: { fontFamily: F.regular, fontSize: 14, color: C.text2, textAlign: 'center', lineHeight: 21, marginTop: 6 },
  error: { fontFamily: F.medium, fontSize: 13, color: C.error, textAlign: 'center', marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 20 },
  btn: { flex: 1 },
});
