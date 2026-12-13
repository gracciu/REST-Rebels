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
import { useApp } from '../context/AppContext';
import { DOCTORS } from '../data/doctors';
import { C } from '../theme';

export default function HomeScreen({ navigation }: any) {
  const { user } = useApp();
  const firstName = user?.nama.split(' ')[0] ?? '';
  const recommended = DOCTORS.slice(0, 2);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={recommended}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ padding: 20 }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.brand}>✚ MediCare</Text>
            <Text style={styles.title}>Selamat Pagi, {firstName}</Text>

            <Text style={[styles.section, { marginTop: 20 }]}>Temukan Ahlinya</Text>
            <TouchableOpacity
              style={styles.findCard}
              onPress={() => navigation.navigate('DoctorList')}
            >
              <View style={styles.iconBox}>
                <Text>🩺</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.findTitle}>Cari dokter</Text>
                <Text style={styles.findDesc}>
                  Pilih dokter terpercaya untuk penanganan terbaik
                </Text>
              </View>
              <Text style={{ color: C.green }}>↗</Text>
            </TouchableOpacity>

            <Text style={[styles.section, { marginTop: 20, marginBottom: 10 }]}>
              Dokter Rekomendasi
            </Text>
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
  separator: { height: 10 },
  brand: { color: C.green, fontWeight: 'bold', marginBottom: 6 },
  title: { fontSize: 26, fontWeight: 'bold', color: C.blueDark },
  section: { fontSize: 16, fontWeight: 'bold', color: C.blueDark },
  findCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#E3EEF3',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: C.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  findTitle: { fontSize: 15, fontWeight: 'bold', color: C.text },
  findDesc: { fontSize: 13, color: C.grey },
});
