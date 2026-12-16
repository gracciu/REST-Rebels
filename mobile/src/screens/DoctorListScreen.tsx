import React, { useMemo, useState } from 'react';
import PressableScale from '../components/PressableScale';
import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FocusStatusBar from '../components/FocusStatusBar';
import AppButton from '../components/AppButton';
import DoctorCard from '../components/DoctorCard';
import IconTile from '../components/IconTile';
import useRefresh from '../hooks/useRefresh';
import ScreenHeader from '../components/ScreenHeader';
import ErrorNote from '../components/ErrorNote';
import { useApp } from '../context/AppContext';
import { availableDates, nextSchedule } from '../data/doctors';
import { MainScreenProps } from '../navigation/types';
import { C, F, NO_OUTLINE, R, SHADOW, TOUCH } from '../theme';
import { toISODate } from '../utils/date';
import { select } from '../utils/haptics';

type Filter = { key: string; label: string };

export default function DoctorListScreen({ navigation }: MainScreenProps<'DoctorList'>) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('semua');
  const [searchFocused, setSearchFocused] = useState(false);
  const { refreshing, onRefresh, tick } = useRefresh();
  // data dokter dari API
  const { doctors: allDoctors, doctorsError } = useApp();

  // Pilihan filter dokter
  const filters: Filter[] = [
    { key: 'semua', label: 'Semua' },
    { key: 'hari-ini', label: 'Praktik hari ini' },
    { key: 'besok', label: 'Praktik besok' },
  ];

  // Filter dan urutkan dokter dari jadwal terdekat
  const doctors = useMemo(() => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const todayISO = toISODate(today);
    const tomorrowISO = toISODate(tomorrow);
    const q = query.trim().toLowerCase();

    return allDoctors.map((d) => {
      const dates = availableDates(d).map(toISODate);
      return { doctor: d, dates, next: nextSchedule(d) };
    })
      .filter(({ doctor }) => !q || doctor.name.toLowerCase().includes(q))
      .filter(({ dates }) => {
        if (filter === 'hari-ini') return dates.includes(todayISO);
        if (filter === 'besok') return dates.includes(tomorrowISO);
        return true;
      })
      .sort((a, b) => {
        const ta = a.next.date?.getTime() ?? Infinity;
        const tb = b.next.date?.getTime() ?? Infinity;
        return ta - tb || a.doctor.name.localeCompare(b.doctor.name);
      });
    // tick ikut supaya jadwal dihitung ulang setelah refresh
  }, [allDoctors, query, filter, tick]);

  const resetFilters = () => {
    setQuery('');
    setFilter('semua');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FocusStatusBar style="dark" />
      <ScreenHeader title="Daftar Dokter" subtitle="Pilih dokter untuk membuat janji temu." onBack={() => navigation.goBack()} />

      {/* Pencarian */}
      <View style={styles.searchWrap}>
        <View style={[styles.search, searchFocused && styles.searchFocus]}>
          <Ionicons name="search" size={18} color={searchFocused ? C.primary : C.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari nama dokter"
            placeholderTextColor={C.muted}
            style={[styles.searchInput, NO_OUTLINE]}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            accessibilityLabel="Cari dokter"
            returnKeyType="search"
            autoCorrect={false}
          />
          {query ? (
            <PressableScale haptic={false} scaleTo={0.94} onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Hapus pencarian">
              <Ionicons name="close-circle" size={18} color={C.muted} />
            </PressableScale>
          ) : null}
        </View>
      </View>

      {/* Filter */}
      <View>
        <ScrollView overScrollMode="never"
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          keyboardShouldPersistTaps="handled"
        >
          {filters.map((f) => {
            const on = filter === f.key;
            return (
              <PressableScale haptic={false} scaleTo={0.94}
                key={f.key}
                onPress={() => {
                  select();
                  setFilter(f.key);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{f.label}</Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      <FlatList overScrollMode="never"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[C.primary]}
            tintColor={C.primary}
          />
        }
        data={doctors}
        keyExtractor={(item) => item.doctor.id.toString()}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={
          <>
            <ErrorNote message={doctorsError} onRetry={onRefresh} />
            <Text style={styles.count}>
              {doctors.length} dari {allDoctors.length} dokter
            </Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <IconTile name="search" tone="sky" size={56} />
            <Text style={styles.emptyTitle}>Dokter tidak ditemukan</Text>
            <Text style={styles.emptyText}>Coba kata kunci lain atau hapus filter.</Text>
            <AppButton label="Hapus filter" variant="outline" onPress={resetFilters} style={{ marginTop: 16, alignSelf: 'stretch' }} />
          </View>
        }
        renderItem={({ item }) => (
          <DoctorCard
            doctor={item.doctor}
            nextLabel={item.next.label}
            unavailable={!item.next.date}
            onPress={() => navigation.navigate('Booking', { doctorId: item.doctor.id })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.page },
  searchWrap: { paddingHorizontal: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: TOUCH,
    paddingHorizontal: 14,
    borderRadius: R.lg,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  searchFocus: { borderColor: C.primary, shadowColor: C.primary, shadowOpacity: 0.16, shadowRadius: 12, elevation: 4 },
  searchInput: { flex: 1, fontFamily: F.regular, fontSize: 15, color: C.text, paddingVertical: 10 },
  chips: { paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: R.full,
    justifyContent: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipOn: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontFamily: F.medium, fontSize: 13, color: C.text2 },
  chipTextOn: { color: C.onPrimary, fontFamily: F.semibold },
  list: { paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 },
  count: { fontFamily: F.medium, fontSize: 13, color: C.muted, marginBottom: 10 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40, paddingHorizontal: 16 },
  emptyTitle: { fontFamily: F.heading, fontSize: 17, color: C.navy, marginTop: 14 },
  emptyText: { fontFamily: F.regular, fontSize: 14, color: C.muted, marginTop: 4, textAlign: 'center' },
});
