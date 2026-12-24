import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bookmark, Heart, Trophy } from 'lucide-react-native';
import { COLORS, GAME_STATUS_META } from '@/config/constants';
import type { GameSummary } from '@/models/game.model';
import type { GameLogWithGame } from '@/models/library.model';
import { StarRatingDisplay } from '@/components/ui/StarRating';
import { GamePosterImage } from './GamePosterImage';

interface GamePosterCardProps {
  game: GameSummary;
  userLog?: GameLogWithGame;
  width?: number;
  aspectRatio?: number;
  showMetadataBelow?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

/**
 * Vertical game poster card with strict pixel dimensions so horizontal FlatLists
 * and 2-column grids never expand to Steam's intrinsic 600x900 artwork size.
 */
export function GamePosterCard({
  game,
  userLog,
  width = 144,
  aspectRatio = 2 / 3,
  showMetadataBelow = true,
  onPress,
  onLongPress,
}: GamePosterCardProps) {
  const statusMeta = userLog ? GAME_STATUS_META[userLog.status] : null;
  const posterHeight = Math.round(width / aspectRatio);

  return (
    <TouchableOpacity
      activeOpacity={0.86}
      onPress={onPress}
      onLongPress={onLongPress}
      style={{ width }}
    >
      <View
        style={{
          width,
          height: posterHeight,
          borderRadius: 18,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.12)',
          backgroundColor: COLORS.surface,
        }}
      >
        <GamePosterImage
          steamAppId={game.steamAppId}
          primaryUrl={game.posterUrl}
          fallbackUrl={game.headerImageUrl}
          style={{ width, height: posterHeight }}
        />

        {/* Top badges */}
        <View
          style={{
            position: 'absolute',
            left: 8,
            right: 8,
            top: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {userLog?.isShowcased ? (
            <View className="flex-row items-center gap-1 rounded-full bg-accent/90 px-2 py-1">
              <Trophy size={10} color="#fff" />
              <Text className="text-[10px] font-bold text-white">Vitrine</Text>
            </View>
          ) : game.discountPercent > 0 ? (
            <View className="rounded-full bg-accent-emerald px-2 py-0.5">
              <Text className="text-[10px] font-extrabold text-canvas-deep">
                -{game.discountPercent}%
              </Text>
            </View>
          ) : (
            <View />
          )}

          {userLog ? (
            <View className="h-7 w-7 items-center justify-center rounded-full bg-black/65">
              {userLog.isFavorite ? (
                <Heart size={13} color={COLORS.accentPink} fill={COLORS.accentPink} />
              ) : (
                <Bookmark
                  size={13}
                  color={statusMeta?.color ?? COLORS.accentGold}
                  fill={statusMeta?.color ?? COLORS.accentGold}
                />
              )}
            </View>
          ) : null}
        </View>

        {/* Bottom gradient overlay */}
        <LinearGradient
          colors={['transparent', 'rgba(9,11,22,0.88)']}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: 10,
            paddingBottom: 9,
            paddingTop: 28,
          }}
        >
          {statusMeta ? (
            <View
              className="self-start rounded-full px-2 py-0.5"
              style={{ backgroundColor: statusMeta.bgColor }}
            >
              <Text className="text-[10px] font-bold" style={{ color: statusMeta.color }}>
                {statusMeta.shortLabel}
              </Text>
            </View>
          ) : !showMetadataBelow ? (
            <Text numberOfLines={2} className="text-xs font-extrabold text-white">
              {game.name}
            </Text>
          ) : null}
        </LinearGradient>
      </View>

      {showMetadataBelow ? (
        <View className="mt-2 px-0.5" style={{ width }}>
          <Text numberOfLines={1} className="text-xs font-bold text-ink-primary">
            {game.name}
          </Text>

          <View className="mt-1 flex-row items-center justify-between">
            {userLog?.rating ? (
              <StarRatingDisplay rating={userLog.rating} size={11} />
            ) : game.priceFormatted ? (
              <Text className="text-[11px] font-medium text-ink-muted">
                {game.priceFormatted}
              </Text>
            ) : (
              <Text className="text-[11px] font-medium text-ink-muted">Steam</Text>
            )}
          </View>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}
