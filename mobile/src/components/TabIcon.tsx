import React, { useEffect, useRef } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Animated, StyleSheet, View } from 'react-native';
import { C } from '../theme';
import { select } from '../utils/haptics';

interface Props {
  focused: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
}

// Ikon tab bawah, ada animasi saat tab aktif
export default function TabIcon({ focused, icon, iconActive }: Props) {
  const v = useRef(new Animated.Value(focused ? 1 : 0)).current;
  const first = useRef(true);

  useEffect(() => {
    if (!first.current && focused) select();
    first.current = false;
    Animated.spring(v, { toValue: focused ? 1 : 0, useNativeDriver: true, speed: 20, bounciness: 4 }).start();
  }, [focused, v]);

  const pillScale = v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const iconScale = v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1.08, 1.04] });

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.pill, { opacity: v, transform: [{ scaleX: pillScale }] }]} />
      <Animated.View style={{ transform: [{ scale: iconScale }] }}>
        <Ionicons name={focused ? iconActive : icon} size={22} color={focused ? C.primary : C.muted} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 56, height: 30, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 15, backgroundColor: C.sky },
});
