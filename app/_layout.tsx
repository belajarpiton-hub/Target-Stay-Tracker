import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuth } from '@/hooks/useAuth';
import { AuthScreen } from '@/components/AuthScreen';
import { View, Platform } from 'react-native';
import { useSettingsStore } from '@/stores/settingsStore';
import { colors } from '@/constants/colors';
import { StealthModeListener } from '@/components/StealthModeListener';
import 'react-native-gesture-handler';


export default function RootLayout() {
  const { isAuthenticated, isAuthenticating, authError, authenticate } = useAuth();
  const { fetchSettings } = useSettingsStore();
  const [isReady, setIsReady] = useState(false);

  // Load settings on app start
  useEffect(() => {
    const initialize = async () => {
      await fetchSettings();
      setIsReady(true);
    };
    initialize();
  }, [fetchSettings]);

  if (!isReady) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen
          onAuthenticate={authenticate}
          isAuthenticating={isAuthenticating}
          authError={authError}
        />
        <StealthModeListener onUnlock={authenticate} />
      </>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerShadowVisible: false,
          headerTintColor: colors.primary,
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
          animation: Platform.OS === 'android' ? 'slide_from_right' : undefined,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Secure Notes",
            headerLargeTitle: true,
          }}
        />
        <Stack.Screen
          name="note/[id]"
          options={{
            title: "Note",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="note/new"
          options={{
            title: "New Note",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            title: "Settings",
            presentation: "card",
          }}
        />
      </Stack>
    </View>
  );
}
