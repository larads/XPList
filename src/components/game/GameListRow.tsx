import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight, Star } from 'lucide-react-native';
import { COLORS, GAME_STATUS_META } from '@/config/constants';
import type { GameSummary } from '@/models/game.model';
import type { GameLogWithGame } from '@/models/library.model';
import { GamePosterImage } from './GamePosterImage';

interface GameListRowProps {
  game: GameSummary;
  userLog?: GameLogWithGame;
  onPress: () => void;
}

/**
 * Compact horizontal game row inspired by Image 1's "New Games" section.
 */
export function GameListRow({ game, userLog, onPress }: GameListRowProps) {
  const statusMeta = userLog ? GAME_STATUS_META[userLog.status] : null;
  const subtitleParts: string[] = [];

  if (game.genres.length > 0) {
    subtitleParts.push(game.genres.slice(0, 2).join(' · '));
  }
  if (game.priceFormatted) {
    subtitleParts.push(game.priceFormatted);
  }

  return (
    <Pressable
      onPress={onPress}
      className="mb-3 flex-row items-center rounded-2xl border border-white/[0.08] bg-surface/85 p-2.5"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View className="h-16 w-16 overflow-hidden rounded-xl bg-surface-elevated">
        <GamePosterImage
          steamAppId={game.steamAppId}
          primaryUrl={game.posterUrl}
          fallbackUrl={game.headerImageUrl}
          style={{ width: 64, height: 64 }}
        />
      </View>

      <View className="ml-3.5 flex-1">
        <Text numberOfLines={1} className="text-sm font-bold text-ink-primary">
          {game.name}
        </Text>

        <Text numberOfLines={1} className="mt-0.5 text-xs text-ink-secondary">
          {subtitleParts.length > 0 ? subtitleParts.join(' • ') : 'Catálogo Steam'}
        </Text>

        <View className="mt-1.5 flex-row items-center gap-2">
          {statusMeta ? (
            <View
              className="rounded-full px-2 py-0.5"
              style={{ backgroundColor: statusMeta.bgColor }}
            >
              <Text className="text-[10px] font-bold" style={{ color: statusMeta.color }}>
                {statusMeta.shortLabel}
              </Text>
            </View>
          ) : null}

          {userLog?.rating ? (
            <View className="flex-row items-center gap-1">
              <Star size={11} color={COLORS.accentGold} fill={COLORS.accentGold} />
              <Text className="text-[11px] font-bold text-accent-gold">
                {userLog.rating.toFixed(1)}
              </Text>
            </View>
          ) : game.metacriticScore ? (
            <View className="rounded-md bg-white/10 px-1.5 py-0.5">
              <Text className="text-[10px] font-bold text-ink-secondary">
                MC {game.metacriticScore}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <ChevronRight size={18} color={COLORS.inkMuted} />
    </Pressable>
  );
}
