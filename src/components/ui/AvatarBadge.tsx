import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { AVATAR_PRESETS } from '@/config/constants';
import { cn } from '@/utils/cn';

interface AvatarBadgeProps {
  presetId: string | undefined;
  avatarUri?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showRing?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: { px: 26, text: 'text-xs' },
  sm: { px: 36, text: 'text-base' },
  md: { px: 44, text: 'text-xl' },
  lg: { px: 64, text: 'text-3xl' },
  xl: { px: 96, text: 'text-5xl' },
} as const;

export function AvatarBadge({
  presetId,
  avatarUri,
  size = 'md',
  showRing = true,
  className,
}: AvatarBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUri]);

  const preset = AVATAR_PRESETS.find((item) => item.id === presetId) ?? AVATAR_PRESETS[0];
  const { px, text } = SIZE_MAP[size];
  const showPhoto = Boolean(avatarUri) && !imgFailed;

  return (
    <View
      className={cn(
        'items-center justify-center overflow-hidden rounded-full',
        showRing && 'border-2 border-accent-bright/80',
        className,
      )}
      style={{ width: px, height: px, backgroundColor: preset.bg }}
    >
      {showPhoto ? (
        <Image
          source={{ uri: avatarUri! }}
          style={{ width: px, height: px }}
          contentFit="cover"
          transition={180}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <Text className={text}>{preset.emoji}</Text>
      )}
    </View>
  );
}
