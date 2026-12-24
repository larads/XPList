import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gamepad2, Play, Star } from 'lucide-react-native';
import { COLORS, GAME_STATUS_META } from '@/config/constants';
import type { GameSummary } from '@/models/game.model';
import type { GameLogWithGame } from '@/models/library.model';
import { GamePosterImage } from './GamePosterImage';

interface FeaturedSpotlightCardProps {
  game: GameSummary;
  userLog?: GameLogWithGame;
  width: number;
  onPress: () => void;
}

/**
 * Large cinema-grade hero poster card with explicit pixel sizing.
 */
export function FeaturedSpotlightCard({
  game,
  userLog,
  width,
  onPress,
}: FeaturedSpotlightCardProps) {
  const height = Math.round(width * 1.15);
  const statusMeta = userLog ? GAME_STATUS_META[userLog.status] : null;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={{
        width,
        height,
        borderRadius: 28,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        backgroundColor: COLORS.surface,
      }}
    >
      <GamePosterImage
        steamAppId={game.steamAppId}
        primaryUrl={game.posterUrl}
        fallbackUrl={game.headerImageUrl}
        style={{ width, height }}
      />

      {/* Top badges */}
      <View
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View className="flex-row items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5">
          <Gamepad2 size={13} color={COLORS.accentGold} />
          <Text className="text-[11px] font-bold tracking-wide text-white">DESTAQUE STEAM</Text>
        </View>

        {game.discountPercent > 0 ? (
          <View className="rounded-full bg-accent-emerald px-2.5 py-1">
            <Text className="text-[11px] font-extrabold text-canvas-deep">
              -{game.discountPercent}%
            </Text>
          </View>
        ) : game.metacriticScore ? (
          <View className="flex-row items-center gap-1 rounded-full bg-black/65 px-2.5 py-1">
            <Star size={11} color={COLORS.accentGold} fill={COLORS.accentGold} />
            <Text className="text-[11px] font-bold text-accent-gold">{game.metacriticScore}</Text>
          </View>
        ) : null}
      </View>

      {/* Bottom dark gradient + CTA */}
      <LinearGradient
        colors={['transparent', 'rgba(9,11,22,0.74)', 'rgba(9,11,22,0.98)']}
        locations={[0.3, 0.7, 1]}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 18,
          paddingBottom: 18,
          paddingTop: 56,
        }}
      >
        <Text numberOfLines={2} className="text-center text-2xl font-black tracking-tight text-white">
          {game.name}
        </Text>

        <View className="mt-2 flex-row items-center justify-center gap-2">
          {game.priceFormatted ? (
            <Text className="text-xs font-semibold text-ink-secondary">{game.priceFormatted}</Text>
          ) : null}
          {statusMeta ? (
            <View
              className="rounded-full px-2.5 py-0.5"
              style={{ backgroundColor: statusMeta.bgColor }}
            >
              <Text className="text-[11px] font-bold" style={{ color: statusMeta.color }}>
                {statusMeta.label}
                {userLog?.rating ? ` • ★ ${userLog.rating.toFixed(1)}` : ''}
              </Text>
            </View>
          ) : null}
        </View>

        <View className="mt-4 items-center">
          <View className="flex-row items-center gap-2 rounded-full bg-accent-gold px-6 py-2.5">
            <Play size={14} color={COLORS.canvasDeep} fill={COLORS.canvasDeep} />
            <Text className="text-xs font-extrabold tracking-wide text-canvas-deep">
              {userLog ? 'Ver no Diário' : 'Explorar & Trailer'}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}
