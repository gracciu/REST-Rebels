import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import { tap } from '../utils/haptics';

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  children: React.ReactNode | ((pressed: boolean) => React.ReactNode);
  // style biasa atau fungsi (pressed)
  style?: StyleProp<ViewStyle> | ((pressed: boolean) => StyleProp<ViewStyle>);
  // tidak dipakai lagi, dibiarkan supaya pemanggil lama tetap jalan
  scaleTo?: number;
  // getar saat ditekan
  haptic?: boolean;
}

// Tombol dengan efek tekan sederhana: warna berubah atau sedikit transparan.
export default function PressableScale({ children, style, scaleTo: _scaleTo, haptic = true, onPress, hitSlop = 6, ...rest }: Props) {
  return (
    <Pressable
      {...rest}
      hitSlop={hitSlop}
      // tekanan tetap dihitung walau jari sedikit bergeser
      pressRetentionOffset={{ top: 20, left: 20, right: 20, bottom: 20 }}
      onPress={(e) => {
        if (haptic) tap();
        onPress?.(e);
      }}
      style={({ pressed }) =>
        typeof style === 'function'
          ? style(pressed)
          : [style, pressed && !rest.disabled && { opacity: 0.7 }]
      }
    >
      {({ pressed }) => (typeof children === 'function' ? children(pressed) : children)}
    </Pressable>
  );
}
