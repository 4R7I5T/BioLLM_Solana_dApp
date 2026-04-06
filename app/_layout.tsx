import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../src/constants/theme';
import { useSolanaWallet } from '../src/hooks/useSolanaWallet';
import { useSettingsStore } from '../src/store/settingsStore';
import { secureStorage } from '../src/services/secureStorage';

export default function RootLayout() {
  const { restoreConnection } = useSolanaWallet();
  const settings = useSettingsStore();

  useEffect(() => {
    // Restore wallet and settings on app launch
    const init = async () => {
      await restoreConnection();
      const onboarded = await secureStorage.getOnboardingComplete();
      settings.setOnboardingComplete(onboarded);
      const currency = await secureStorage.getDefaultCurrency();
      if (currency) settings.setDefaultCurrency(currency);
    };
    init();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <View style={styles.root}>
          <StatusBar style="light" backgroundColor={colors.bg} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="chat/[id]"
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.bg },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: 'monospace', fontSize: 16 },
                title: 'Chat',
              }}
            />
            <Stack.Screen
              name="payment/credits"
              options={{
                presentation: 'modal',
                headerShown: true,
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                title: 'Buy Credits',
              }}
            />
            <Stack.Screen
              name="onboarding/index"
              options={{
                headerShown: false,
                animation: 'fade',
              }}
            />
          </Stack>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
