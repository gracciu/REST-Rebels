import React from 'react';
import { Text, View } from 'react-native';
import { C } from '../theme';

export default function Logo({ size = 1 }: { size?: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 56 * size, color: C.blueDark }}>✚</Text>
      <Text style={{ fontSize: 28 * size, fontWeight: 'bold', color: C.blueDark }}>MediCare</Text>
    </View>
  );
}
