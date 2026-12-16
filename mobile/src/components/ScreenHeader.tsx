import React from 'react';
import PressableScale from './PressableScale';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { C, F, SHADOW, TOUCH } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  // tombol tambahan di kanan judul (opsional)
  right?: React.ReactNode;
}

// Header halaman + tombol kembali
export default function ScreenHeader({ title, subtitle, onBack, right }: Props) {
  return (
    <View style={styles.wrap}>
      {onBack && (
        <PressableScale scaleTo={0.9}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          hitSlop={4}
          style={(pressed) => [styles.back, pressed && { backgroundColor: C.primarySoft }]}
        >
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </PressableScale>
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  back: {
    width: TOUCH,
    height: TOUCH,
    borderRadius: TOUCH / 2,
    backgroundColor: C.surface,
    ...SHADOW.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: F.heading, fontSize: 22, color: C.navy },
  subtitle: { fontFamily: F.regular, fontSize: 13, color: C.muted, marginTop: 2 },
});
