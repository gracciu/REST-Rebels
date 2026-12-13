import React from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DoctorCard from '../components/DoctorCard';
import { DOCTORS } from '../data/doctors';
import { C } from '../theme';

export default function DoctorListScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Daftar Dokter</Text>
      </View>

      <FlatList
        data={DOCTORS}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20, paddingTop: 8 }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 10 }}>
            <Text style={styles.hint}>Pilih dokter untuk melanjutkan janji temu.</Text>
            <View style={styles.row}>
              <Text style={styles.section}>Semua dokter</Text>
              <Text style={styles.badge}>{DOCTORS.length} dokter</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <DoctorCard
            doctor={item}
            onPress={() => navigation.navigate('Booking', { doctorId: item.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 4 },
  back: { fontSize: 24, marginRight: 14, color: C.text },
  title: { fontSize: 24, fontWeight: 'bold', color: C.blueDark },
  hint: { fontSize: 13, color: C.grey, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  section: { fontSize: 16, fontWeight: 'bold', color: C.blueDark },
  badge: {
    backgroundColor: C.greenSoft,
    color: C.green,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    fontSize: 12,
  },
  separator: { height: 10 },
});
