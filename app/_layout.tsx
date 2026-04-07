import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { colors } from '../src/constants/theme';
import { useSolanaWallet } from '../src/hooks/useSolanaWallet';
import { useSettingsStore } from '../src/store/settingsStore';
import { useWalletStore } from '../src/store/walletStore';
import { secureStorage } from '../src/services/secureStorage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { restoreConnection } = useSolanaWallet();
  const settings = useSettingsStore();
  const walletStore = useWalletStore();

  const [fontsLoaded] = useFonts({
    'SpaceGrotesk-Bold': require('../assets/fonts/SpaceGrotesk-Bold.ttf'),
    'SpaceGrotesk-Medium': require('../assets/fonts/SpaceGrotesk-Medium.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    const init = async () => {
      await restoreConnection();
      const onboarded = await secureStorage.getOnboardingComplete();
      settings.setOnboardingComplete(onboarded);
      const currency = await secureStorage.getDefaultCurrency();
      if (currency) settings.setDefaultCurrency(currency);
      const freeMessages = await secureStorage.getFreeMessages();
      walletStore.setFreeMessages(freeMessages);
      const autoPay = await secureStorage.getAutoPay();
      walletStore.setAutoPay(autoPay);
    };
    init();
  }, []);

  if (!fontsLoaded) return null;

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
                headerTitleStyle: { fontFamily: 'SpaceGrotesk-Medium', fontSize: 16 },
                title: 'Chat',
                contentStyle: { backgroundColor: colors.bg },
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
              name="wallet/create"
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.bg },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: 'SpaceGrotesk-Medium', fontSize: 16 },
                title: 'Create Wallet',
              }}
            />
            <Stack.Screen
              name="wallet/confirm"
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.bg },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: 'SpaceGrotesk-Medium', fontSize: 16 },
                title: 'Confirm Backup',
              }}
            />
            <Stack.Screen
              name="wallet/import"
              options={{
                headerShown: true,
                headerStyle: { backgroundColor: colors.bg },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: 'SpaceGrotesk-Medium', fontSize: 16 },
                title: 'Import Wallet',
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
