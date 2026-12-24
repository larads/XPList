import '../global.css';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '@/config/constants';
import { DatabaseProvider } from '@/database/DatabaseProvider';
import { networkService } from '@/services/network/network.service';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProfileStore } from '@/stores/useProfileStore';

function AppShell() {
  const router = useRouter();
  const segments = useSegments();

  const profile = useProfileStore((s) => s.profile);
  const profileHydrated = useProfileStore((s) => s.isHydrated);
  const hydrateProfile = useProfileStore((s) => s.hydrateProfile);
  const hydrateLibrary = useLibraryStore((s) => s.hydrateLibrary);
  const libraryHydrated = useLibraryStore((s) => s.isHydrated);
  const setOnline = useCatalogStore((s) => s.setOnline);

  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([hydrateProfile(), hydrateLibrary()]).finally(() => {
      if (active) setBootstrapped(true);
    });

    networkService.isOnline().then((online) => {
      if (active) setOnline(online);
    });

    const unsubscribe = networkService.subscribe((online) => {
      setOnline(online);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [hydrateLibrary, hydrateProfile, setOnline]);

  useEffect(() => {
    if (!bootstrapped || !profileHydrated || !libraryHydrated || !profile) return;

    const inOnboarding = segments[0] === 'onboarding';
    if (!profile.onboardingCompleted && !inOnboarding) {
      router.replace('/onboarding');
    } else if (profile.onboardingCompleted && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [bootstrapped, libraryHydrated, profile, profileHydrated, router, segments]);

  if (!bootstrapped || !profileHydrated || !libraryHydrated) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="small" color={COLORS.accentBright} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.canvas },
        animation: 'fade_from_bottom',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
      <Stack.Screen
        name="game/[id]"
        options={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <DatabaseProvider>
        <AppShell />
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
