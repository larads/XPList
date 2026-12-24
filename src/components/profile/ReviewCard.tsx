import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Clock, Monitor } from 'lucide-react-native';
import { COLORS, GAME_STATUS_META } from '@/config/constants';
import type { GameLogWithGame } from '@/models/library.model';
import { GamePosterImage } from '@/components/game/GamePosterImage';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { formatHours, formatRelativeDate } from '@/utils/formatters';

interface ReviewCardProps {
  entry: GameLogWithGame;
  onPress: () => void;
}

export function ReviewCard({ entry, onPress }: ReviewCardProps) {
  const statusMeta = GAME_STATUS_META[entry.status];

  return (
    <Pressable
      onPress={onPress}
      className="mb-3.5 rounded-3xl border border-white/10 bg-surface/85 p-4"
      style={({ pressed }) => ({ opacity: pressed ? 0.88 : 1 })}
    >
      <View className="flex-row items-center">
        <View className="h-16 w-12 overflow-hidden rounded-xl bg-surface-elevated">
          <GamePosterImage
            steamAppId={entry.steamAppId}
            primaryUrl={entry.game.posterUrl}
            fallbackUrl={entry.game.headerImageUrl}
            style={{ width: 48, height: 64 }}
          />
        </View>

        <View className="ml-3.5 flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text numberOfLines={1} className="flex-1 text-sm font-extrabold text-ink-primary">
              {entry.game.name}
            </Text>
            <Text className="text-[11px] font-medium text-ink-muted">
              {formatRelativeDate(entry.updatedAt)}
            </Text>
          </View>

          <View className="mt-1.5 flex-row flex-wrap items-center gap-2">
            <StarRatingDisplay rating={entry.rating} size={12} />
            <View
              className="rounded-full px-2 py-0.5"
              style={{ backgroundColor: statusMeta.bgColor }}
            >
              <Text className="text-[10px] font-bold" style={{ color: statusMeta.color }}>
                {statusMeta.label}
              </Text>
            </View>
          </View>

          <View className="mt-1.5 flex-row items-center gap-3">
            {entry.platform ? (
              <View className="flex-row items-center gap-1">
                <Monitor size={11} color={COLORS.inkMuted} />
                <Text className="text-[11px] text-ink-muted">{entry.platform}</Text>
              </View>
            ) : null}
            {entry.hoursPlayed ? (
              <View className="flex-row items-center gap-1">
                <Clock size={11} color={COLORS.inkMuted} />
                <Text className="text-[11px] text-ink-muted">
                  {formatHours(entry.hoursPlayed)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {entry.review ? (
        <Text className="mt-3 text-xs leading-5 text-ink-secondary">{entry.review}</Text>
      ) : null}
    </Pressable>
  );
}
