import React, { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppProvider, useApp } from './src/context/AppContext';
import { AuthStackParamList, MainStackParamList, MainTabParamList } from './src/navigation/types';
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import DoctorListScreen from './src/screens/DoctorListScreen';
import BookingScreen from './src/screens/BookingScreen';
import AppointmentScreen from './src/screens/AppointmentScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import TabIcon from './src/components/TabIcon';
import { C, F, SHADOW } from './src/theme';
import './src/utils/webTouch';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: C.primary, background: C.page, card: C.surface, text: C.text, border: C.border },
};

type IconName = keyof typeof Ionicons.glyphMap;
const TAB_ICONS: Record<keyof MainTabParamList, [IconName, IconName]> = {
  Beranda: ['home', 'home-outline'],
  JanjiTemu: ['calendar', 'calendar-outline'],
  Profil: ['person', 'person-outline'],
};

function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 11.5, marginTop: 4 },
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopWidth: 0,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          paddingTop: 6,
          height: 72 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          position: 'absolute',
          ...SHADOW.raised,
        },
        tabBarItemStyle: { height: 58 },
        tabBarIcon: ({ focused }) => (
          <TabIcon focused={focused} icon={TAB_ICONS[route.name][1]} iconActive={TAB_ICONS[route.name][0]} />
        ),
      })}
    >
      <Tab.Screen name="Beranda" component={HomeScreen} />
      <Tab.Screen name="JanjiTemu" component={AppointmentScreen} options={{ title: 'Janji Temu' }} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Kalau belum login tampil Login/Register, kalau sudah tampil halaman utama
function RootNavigator() {
  const { isLoggedIn } = useApp();

  if (!isLoggedIn) {
    return (
      <AuthStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.navy } }}>
        <AuthStack.Screen name="Login" component={LoginScreen} />
        <AuthStack.Screen name="Register" component={RegisterScreen} />
      </AuthStack.Navigator>
    );
  }

  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Tabs" component={MainTabs} />
      <MainStack.Screen name="DoctorList" component={DoctorListScreen} />
      <MainStack.Screen name="Booking" component={BookingScreen} />
      <MainStack.Screen name="EditProfile" component={EditProfileScreen} />
    </MainStack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    ...Ionicons.font,
  });
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    // Splash tampil minimal 1,2 detik
    const timer = setTimeout(() => setSplashDone(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const ready = (fontsLoaded || !!fontError) && splashDone;

  return (
    <SafeAreaProvider>
      <AppProvider>
        {ready ? (
          <NavigationContainer theme={navTheme}>
            <RootNavigator />
          </NavigationContainer>
        ) : (
          <>
            <StatusBar style="light" />
            <SplashScreen fontsReady={fontsLoaded} />
          </>
        )}
      </AppProvider>
    </SafeAreaProvider>
  );
}
