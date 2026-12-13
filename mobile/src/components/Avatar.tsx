import React from 'react';
import { Text, View } from 'react-native';
import { C } from '../theme';

export default function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        backgroundColor: C.greenSoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontWeight: 'bold', color: C.green, fontSize: size / 2.5 }}>
        {name.replace('Dr. ', '').slice(0, 1)}
      </Text>
    </View>
  );
}
