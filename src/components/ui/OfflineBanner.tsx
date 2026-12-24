import React from 'react';
import { Text, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { COLORS } from '@/config/constants';

interface OfflineBannerProps {
  visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
  if (!visible) return null;

  return (
    <View className="mx-5 mb-3 flex-row items-center gap-2 rounded-2xl border border-accent-gold/30 bg-accent-gold/10 px-3.5 py-2.5">
      <WifiOff size={15} color={COLORS.accentGold} />
      <Text className="flex-1 text-xs font-medium text-accent-gold">
        Modo offline — exibindo catálogo salvo localmente no SQLite.
      </Text>
    </View>
  );
}
