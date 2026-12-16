import React, { useState } from 'react';
import PressableScale from './PressableScale';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { C, F, R, TOUCH, NO_OUTLINE } from '../theme';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  hint?: string;
  // input password (ada tombol lihat)
  password?: boolean;
  // tombol tambahan di kanan input (contoh: tombol kalender)
  right?: React.ReactNode;
}

export default function TextField({ label, icon, error, hint, password = false, right, multiline, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);

  const borderColor = error ? C.error : focused ? C.primary : C.borderInput;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          multiline && styles.fieldMulti,
          { borderColor, borderWidth: focused || error ? 2 : 1 },
          focused && !error && styles.fieldFocus,
        ]}
      >
        {icon && <Ionicons name={icon} size={20} color={focused ? C.primary : C.muted} style={styles.icon} />}
        <TextInput
          {...input}
          multiline={multiline}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={C.muted}
          secureTextEntry={password && !show}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMulti, NO_OUTLINE]}
        />
        {password && (
          <PressableScale haptic={false} scaleTo={0.94}
            onPress={() => setShow((s) => !s)}
            hitSlop={8}
            style={styles.eye}
            accessibilityRole="button"
            accessibilityLabel={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          >
            <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={C.muted} />
          </PressableScale>
        )}
        {right}
      </View>
      {error ? (
        <View style={styles.msgRow}>
          <Ionicons name="alert-circle" size={14} color={C.error} />
          <Text style={[styles.msg, { color: C.error }]}>{error}</Text>
        </View>
      ) : hint ? (
        <Text style={[styles.msg, { color: C.muted }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontFamily: F.semibold, fontSize: 14, color: C.text2, marginBottom: 6 },
  field: {
    minHeight: TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: R.md,
    paddingHorizontal: 12,
  },
  fieldFocus: { backgroundColor: '#FBFDFF', shadowColor: C.primary, shadowOpacity: 0.14, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  fieldMulti: { alignItems: 'flex-start', paddingVertical: 10 },
  icon: { marginRight: 8 },
  input: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.text, paddingVertical: 10 },
  inputMulti: { minHeight: 88, paddingTop: 0, textAlignVertical: 'top' },
  eye: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  msgRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  msg: { fontFamily: F.regular, fontSize: 13, marginTop: 6 },
});
