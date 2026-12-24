import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../../drizzle/migrations';
import { db } from './client';
import { seedDatabaseIfNeeded } from './seed';
import { COLORS } from '@/config/constants';

interface DatabaseProviderProps {
  children: React.ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const { success, error } = useMigrations(db, migrations);
  const [seedReady, setSeedReady] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  useEffect(() => {
    if (!success) return;
    let active = true;

    seedDatabaseIfNeeded()
      .then(() => {
        if (active) setSeedReady(true);
      })
      .catch((err: unknown) => {
        if (active) {
          setSeedError(err instanceof Error ? err.message : 'Erro ao inicializar banco local');
        }
      });

    return () => {
      active = false;
    };
  }, [success]);

  if (error || seedError) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6">
        <View className="w-full rounded-3xl border border-accent-rose/30 bg-surface p-6">
          <Text className="text-lg font-bold text-ink-primary">Erro no banco offline</Text>
          <Text className="mt-2 text-sm text-ink-secondary">
            {error?.message ?? seedError}
          </Text>
        </View>
      </View>
    );
  }

  if (!success || !seedReady) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <Text className="mb-3 text-3xl font-black tracking-tight text-ink-primary">
          XP<Text className="text-accent-bright">List</Text>
        </Text>
        <ActivityIndicator size="small" color={COLORS.accentBright} />
        <Text className="mt-3 text-xs font-medium text-ink-muted">
          Preparando seu diário offline...
        </Text>
      </View>
    );
  }

  return <>{children}</>;
}
