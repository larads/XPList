import React, { useEffect, useState } from 'react';
import { View, type StyleProp } from 'react-native';
import { Image, type ImageStyle } from 'expo-image';
import { Gamepad2 } from 'lucide-react-native';
import { COLORS } from '@/config/constants';
import { getSteamHeaderUrl, getSteamPosterFallbackUrl } from '@/utils/formatters';

interface GamePosterImageProps {
  steamAppId: number;
  primaryUrl: string;
  fallbackUrl?: string;
  style?: StyleProp<ImageStyle>;
  contentFit?: 'cover' | 'contain';
}

/**
 * Resilient Steam artwork component that gracefully steps down from
 * 600x900@2x portrait art -> 600x900 -> header_image -> dark placeholder.
 */
export function GamePosterImage({
  steamAppId,
  primaryUrl,
  fallbackUrl,
  style,
  contentFit = 'cover',
}: GamePosterImageProps) {
  const candidates = Array.from(
    new Set(
      [
        primaryUrl,
        getSteamPosterFallbackUrl(steamAppId),
        fallbackUrl,
        getSteamHeaderUrl(steamAppId),
      ].filter((uri): uri is string => Boolean(uri)),
    ),
  );

  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [steamAppId, primaryUrl, fallbackUrl]);

  const activeUri = candidates[candidateIndex];

  if (!activeUri) {
    return (
      <View
        style={[
          {
            backgroundColor: COLORS.surfaceElevated,
            alignItems: 'center',
            justifyContent: 'center',
          },
          style as object,
        ]}
      >
        <Gamepad2 size={28} color={COLORS.inkMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: activeUri }}
      style={[{ backgroundColor: COLORS.surface }, style]}
      contentFit={contentFit}
      transition={220}
      cachePolicy="memory-disk"
      onError={() => {
        if (candidateIndex + 1 < candidates.length) {
          setCandidateIndex((prev) => prev + 1);
        } else {
          setCandidateIndex(candidates.length);
        }
      }}
    />
  );
}
