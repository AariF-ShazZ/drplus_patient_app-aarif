import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { appStore, fetchSession, useAppDispatch } from '@/store';
import { theme } from '@/theme';

/**
 * Anchors the root navigator to `(tabs)` so the public Homepage (`/(tabs)/index`)
 * is ALWAYS the initial screen on app launch (even when unauthenticated),
 * matching the DrPlus patient website flow.
 */
export const unstable_settings = {
  anchor: '(tabs)',
};

function SessionBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(fetchSession());
  }, [dispatch]);

  return null;
}

export default function RootLayout() {
  return (
    <Provider store={appStore}>
      <SafeAreaProvider>
        <SessionBootstrap />
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="doctors/[id]" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </Provider>
  );
}