import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';

// Layar sebelum login
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Tab bawah setelah login
export type MainTabParamList = {
  Beranda: undefined;
  JanjiTemu: undefined;
  Profil: undefined;
};

// Layar setelah login
export type MainStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList>;
  DoctorList: undefined;
  // appointmentId dipakai waktu ubah jadwal
  Booking: { doctorId: number; appointmentId?: number };
  EditProfile: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<AuthStackParamList, T>;
export type MainScreenProps<T extends keyof MainStackParamList> = NativeStackScreenProps<MainStackParamList, T>;
export type MainNavigation = NativeStackNavigationProp<MainStackParamList>;
