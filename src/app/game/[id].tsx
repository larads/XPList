import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Award,
  Calendar,
  Image as ImageIcon,
  ListPlus,
  Play,
  Plus,
  Star,
  ThumbsUp,
  Trophy,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, GAME_STATUS_META } from '@/config/constants';
import {
  CustomListPickerModal,
  GameMediaSection,
  ScreenshotLightboxModal,
} from '@/components/game/GameMediaSection';
import { GamePosterImage } from '@/components/game/GamePosterImage';
import { LogGameModal } from '@/components/game/LogGameModal';
import { TrailerVideoPlayer } from '@/components/game/TrailerVideoPlayer';
import { ReviewCard } from '@/components/profile/ReviewCard';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { cn } from '@/utils/cn';
import { formatCompactNumber, formatRating } from '@/utils/formatters';
import { useGameDetailViewModel } from '@/viewmodels/useGameDetailViewModel';

export default function GameDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const vm = useGameDetailViewModel(Number.parseInt(id ?? '0', 10));

  if (vm.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="large" color={COLORS.accentGold} />
        <Text className="mt-3 text-xs font-medium text-ink-secondary">Carregando detalhes da Steam...</Text>
      </View>
    );
  }

  if (!vm.detail) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6">
        <Text className="text-lg font-black text-ink-primary">Jogo indisponível</Text>
        <Pressable onPress={vm.onGoBack} className="mt-5 rounded-full bg-accent px-6 py-3">
          <Text className="text-xs font-bold text-white">Voltar</Text>
        </Pressable>
      </View>
    );
  }

  const { detail, existingLog } = vm;
  const statusMeta = existingLog ? GAME_STATUS_META[existingLog.status] : null;
  const description = detail.detailedDescription || detail.shortDescription;

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {/* Full-bleed Hero */}
        <View style={{ height: 390 + insets.top }} className="w-full bg-surface">
          <GamePosterImage
            steamAppId={detail.steamAppId}
            primaryUrl={detail.heroImageUrl || detail.posterUrl}
            fallbackUrl={detail.headerImageUrl}
            style={{ width: '100%', height: '100%' }}
          />
          <LinearGradient
            colors={['rgba(9,11,22,0.5)', 'rgba(9,11,22,0.2)', 'rgba(9,11,22,0.92)', COLORS.canvas]}
            locations={[0, 0.35, 0.78, 1]}
            style={{ position: 'absolute', inset: 0 }}
          />

          <View style={{ paddingTop: insets.top + 10 }} className="absolute left-5 right-5 top-0 flex-row items-center justify-between">
            <Pressable onPress={vm.onGoBack} className="h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/55">
              <ArrowLeft size={20} color="#fff" />
            </Pressable>
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={vm.onSetAsProfileBanner}
                className={cn(
                  'flex-row items-center gap-1.5 rounded-full border px-3 py-2',
                  vm.isCurrentProfileBanner ? 'border-accent-gold bg-accent-gold/25' : 'border-white/15 bg-black/55',
                )}
              >
                <ImageIcon size={14} color={vm.isCurrentProfileBanner ? COLORS.accentGold : '#fff'} />
                <Text className={cn('text-[11px] font-bold', vm.isCurrentProfileBanner ? 'text-accent-gold' : 'text-white')}>
                  {vm.isCurrentProfileBanner ? 'Banner Ativo' : 'Usar no Banner'}
                </Text>
              </Pressable>
              <Pressable onPress={() => vm.setListPickerVisible(true)} className="h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/55">
                <ListPlus size={18} color="#fff" />
              </Pressable>
            </View>
          </View>

          {vm.primaryMovie && !vm.activeMovie ? (
            <Pressable
              onPress={() => vm.onPlayMovie(vm.primaryMovie!)}
              className="absolute right-5 top-1/2 -mt-6 flex-row items-center gap-2 rounded-full border border-white/20 bg-black/65 px-4 py-2.5"
            >
              <Play size={14} color={COLORS.accentGold} fill={COLORS.accentGold} />
              <Text className="text-xs font-extrabold text-white">Assistir Trailer</Text>
            </Pressable>
          ) : null}

          <View className="absolute bottom-4 left-5 right-5">
            <View className="flex-row items-end gap-3.5">
              <View className="h-28 w-20 overflow-hidden rounded-2xl border border-white/20 bg-surface">
                <GamePosterImage
                  steamAppId={detail.steamAppId}
                  primaryUrl={detail.posterUrl}
                  fallbackUrl={detail.headerImageUrl}
                  style={{ width: 80, height: 112 }}
                />
              </View>
              <View className="flex-1">
                <Text numberOfLines={2} className="text-2xl font-black leading-7 text-white">{detail.name}</Text>
                <View className="mt-2 flex-row flex-wrap items-center gap-1.5">
                  {detail.genres.slice(0, 2).map((genre) => (
                    <View key={genre} className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5">
                      <Text className="text-[11px] font-semibold text-ink-primary">{genre}</Text>
                    </View>
                  ))}
                  {detail.priceFormatted ? (
                    <Text className="ml-1 text-xs font-bold text-accent-emerald">{detail.priceFormatted}</Text>
                  ) : null}
                </View>
              </View>
            </View>

            <View className="mt-4 flex-row items-center gap-2.5">
              <Pressable onPress={vm.onOpenLogModal} className="flex-1 flex-row items-center justify-center gap-2 rounded-full bg-accent py-3.5">
                {existingLog ? <Star size={15} color={COLORS.accentGold} fill={COLORS.accentGold} /> : <Plus size={16} color="#fff" />}
                <Text className="text-xs font-black tracking-wide text-white">
                  {existingLog
                    ? `${statusMeta?.label}${existingLog.rating ? ` • ${existingLog.rating.toFixed(1)}` : ''}`
                    : 'Registrar no Diário'}
                </Text>
              </Pressable>

              <Pressable
                onPress={vm.onToggleShowcase}
                className={cn(
                  'flex-row items-center justify-center gap-1.5 rounded-full border px-4 py-3.5',
                  existingLog?.isShowcased ? 'border-accent-gold bg-accent-gold' : 'border-white/15 bg-surface',
                )}
              >
                <Trophy size={15} color={existingLog?.isShowcased ? COLORS.canvasDeep : COLORS.accentGold} />
                <Text className={cn('text-xs font-extrabold', existingLog?.isShowcased ? 'text-canvas-deep' : 'text-ink-primary')}>
                  {existingLog?.isShowcased ? 'Na Vitrine' : 'Vitrine'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        <OfflineBanner visible={!vm.isOnline} />

        {vm.activeMovie ? (
          <View className="mx-5 mt-3">
            <TrailerVideoPlayer movie={vm.activeMovie} onClose={vm.onCloseVideo} />
          </View>
        ) : null}

        <View className="mt-3 px-5">
          {/* 3-Column Metrics */}
          <View className="flex-row items-center justify-around rounded-3xl border border-white/10 bg-surface/90 py-4">
            <View className="items-center px-2">
              <View className="flex-row items-center gap-1">
                <Award size={15} color={COLORS.accentEmerald} />
                <Text className="text-base font-black text-ink-primary">{detail.metacriticScore ?? '—'}</Text>
              </View>
              <Text className="mt-0.5 text-[11px] font-medium text-ink-muted">Metacritic</Text>
            </View>
            <View className="h-8 w-[1px] bg-white/10" />
            <View className="items-center px-2">
              <View className="flex-row items-center gap-1">
                <ThumbsUp size={14} color={COLORS.accentCyan} />
                <Text className="text-base font-black text-ink-primary">{formatCompactNumber(detail.recommendationsTotal)}</Text>
              </View>
              <Text className="mt-0.5 text-[11px] font-medium text-ink-muted">Steam Likes</Text>
            </View>
            <View className="h-8 w-[1px] bg-white/10" />
            <Pressable onPress={vm.onOpenLogModal} className="items-center px-2">
              <View className="flex-row items-center gap-1">
                <Star size={15} color={COLORS.accentGold} fill={existingLog?.rating ? COLORS.accentGold : 'transparent'} />
                <Text className="text-base font-black text-accent-gold">
                  {existingLog?.rating ? formatRating(existingLog.rating) : 'Avaliar'}
                </Text>
              </View>
              <Text className="mt-0.5 text-[11px] font-medium text-ink-muted">Sua Nota</Text>
            </Pressable>
          </View>

          {vm.isSyncingDetails ? (
            <View className="mt-3 flex-row items-center justify-center gap-2">
              <ActivityIndicator size="small" color={COLORS.accentBright} />
              <Text className="text-[11px] text-ink-muted">Buscando trailers e detalhes completos na Steam...</Text>
            </View>
          ) : null}

          {existingLog?.review ? (
            <View className="mt-5">
              <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-secondary">Sua Review</Text>
              <ReviewCard entry={existingLog} onPress={vm.onOpenLogModal} />
            </View>
          ) : null}

          <View className="mt-5">
            <Text className="text-base font-black text-ink-primary">Sobre o Jogo</Text>
            <Text numberOfLines={vm.isDescriptionExpanded ? undefined : 5} className="mt-2 text-sm leading-6 text-ink-secondary">
              {description || 'Descrição indisponível no cache offline.'}
            </Text>
            {description.length > 220 ? (
              <Pressable onPress={vm.onToggleDescription} className="mt-1.5 self-start">
                <Text className="text-xs font-bold text-accent-bright">
                  {vm.isDescriptionExpanded ? 'Mostrar menos' : 'Ler mais'}
                </Text>
              </Pressable>
            ) : null}
            <View className="mt-4 flex-row flex-wrap gap-2">
              {detail.releaseDate ? (
                <View className="flex-row items-center gap-1.5 rounded-xl border border-white/10 bg-surface px-3 py-2">
                  <Calendar size={12} color={COLORS.inkMuted} />
                  <Text className="text-xs font-semibold text-ink-secondary">{detail.releaseDate}</Text>
                </View>
              ) : null}
              {detail.developers[0] ? (
                <View className="rounded-xl border border-white/10 bg-surface px-3 py-2">
                  <Text className="text-xs font-semibold text-ink-secondary">{detail.developers[0]}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <GameMediaSection
            movies={detail.movies}
            screenshots={detail.screenshots}
            activeMovieId={vm.activeMovie?.id ?? null}
            onPlayMovie={vm.onPlayMovie}
            onOpenScreenshot={vm.setSelectedScreenshotUrl}
          />
        </View>
      </ScrollView>

      <LogGameModal
        visible={vm.logModalVisible}
        steamAppId={detail.steamAppId}
        gameName={detail.name}
        existingLog={existingLog}
        isSaving={vm.isMutating}
        onClose={vm.onCloseLogModal}
        onSave={vm.onSaveLog}
        onDelete={vm.onDeleteLog}
      />
      <CustomListPickerModal
        visible={vm.listPickerVisible}
        steamAppId={detail.steamAppId}
        lists={vm.customLists}
        onToggle={vm.onToggleInCustomList}
        onClose={() => vm.setListPickerVisible(false)}
      />
      <ScreenshotLightboxModal uri={vm.selectedScreenshotUrl} onClose={() => vm.setSelectedScreenshotUrl(null)} />
    </View>
  );
}
