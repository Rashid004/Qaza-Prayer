import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-gesture-handler';

import { AuthProvider } from './contexts/AuthContext';
import { PrayerProvider } from './contexts/PrayerContext';
import { AppNavigator } from './navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PrayerProvider>
          <AppNavigator />
          <StatusBar style="auto" />
        </PrayerProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}