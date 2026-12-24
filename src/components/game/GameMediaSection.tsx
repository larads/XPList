import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Film, Play, X } from 'lucide-react-native';
import { COLORS } from '@/config/constants';
import type { GameMovie, GameScreenshot } from '@/models/game.model';
import type { CustomListWithGames } from '@/models/library.model';
import { cn } from '@/utils/cn';

interface GameMediaSectionProps {
  movies: GameMovie[];
  screenshots: GameScreenshot[];
  activeMovieId: number | null;
  onPlayMovie: (movie: GameMovie) => void;
  onOpenScreenshot: (url: string) => void;
}

export function GameMediaSection({
  movies,
  screenshots,
  activeMovieId,
  onPlayMovie,
  onOpenScreenshot,
}: GameMediaSectionProps) {
  return (
    <>
      {movies.length > 0 ? (
        <View className="mt-7">
          <View className="mb-3 flex-row items-center gap-2">
            <Film size={16} color={COLORS.accentGold} />
            <Text className="text-base font-black text-ink-primary">
              Trailers & Vídeos ({movies.length})
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {movies.map((movie) => {
              const playing = activeMovieId === movie.id;
              return (
                <Pressable
                  key={movie.id}
                  onPress={() => onPlayMovie(movie)}
                  className={cn(
                    'w-64 overflow-hidden rounded-2xl border bg-surface',
                    playing ? 'border-accent-gold' : 'border-white/10',
                  )}
                >
                  <View className="h-36 w-full bg-black">
                    <Image source={{ uri: movie.thumbnail }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                    <LinearGradient
                      colors={['transparent', 'rgba(9,11,22,0.8)']}
                      style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <View className="h-11 w-11 items-center justify-center rounded-full bg-accent/90">
                        <Play size={18} color="#fff" fill="#fff" />
                      </View>
                    </LinearGradient>
                    <View className="absolute left-2.5 top-2.5 rounded-full bg-accent-rose px-2 py-0.5">
                      <Text className="text-[10px] font-black text-white">
                        {playing ? 'REPRODUZINDO' : 'TRAILER'}
                      </Text>
                    </View>
                  </View>
                  <View className="p-3">
                    <Text numberOfLines={1} className="text-xs font-bold text-ink-primary">{movie.name}</Text>
                    <Text className="mt-0.5 text-[10px] font-medium uppercase text-ink-muted">
                      Stream {movie.format} • Steam
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {screenshots.length > 0 ? (
        <View className="mt-7">
          <Text className="mb-3 text-base font-black text-ink-primary">Screenshots</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {screenshots.slice(0, 10).map((ss) => (
              <Pressable
                key={ss.id}
                onPress={() => onOpenScreenshot(ss.fullUrl)}
                className="h-36 w-60 overflow-hidden rounded-2xl border border-white/10 bg-surface"
              >
                <Image source={{ uri: ss.thumbnailUrl }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={200} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </>
  );
}

export function CustomListPickerModal({
  visible,
  steamAppId,
  lists,
  onToggle,
  onClose,
}: {
  visible: boolean;
  steamAppId: number;
  lists: CustomListWithGames[];
  onToggle: (listId: number) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/75 px-5">
        <View className="w-full rounded-[28px] border border-white/15 bg-canvas-indigo p-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-base font-black text-ink-primary">Adicionar a uma Lista</Text>
            <Pressable onPress={onClose} className="h-8 w-8 items-center justify-center rounded-full bg-white/10">
              <X size={15} color="#fff" />
            </Pressable>
          </View>
          {lists.length === 0 ? (
            <Text className="py-4 text-center text-xs text-ink-secondary">
              Crie listas personalizadas na aba "Lista → Listas".
            </Text>
          ) : (
            lists.map((list) => (
              <Pressable
                key={list.id}
                onPress={() => onToggle(list.id)}
                className="mb-2 flex-row items-center justify-between rounded-2xl border border-white/10 bg-surface px-4 py-3"
              >
                <View className="flex-row items-center gap-2.5">
                  <View className="h-3 w-3 rounded-full" style={{ backgroundColor: list.accentColor }} />
                  <Text className="text-sm font-bold text-ink-primary">{list.name}</Text>
                </View>
                {list.games.some((g) => g.steamAppId === steamAppId) ? (
                  <Check size={16} color={COLORS.accentEmerald} />
                ) : null}
              </Pressable>
            ))
          )}
        </View>
      </View>
    </Modal>
  );
}

export function ScreenshotLightboxModal({ uri, onClose }: { uri: string | null; onClose: () => void }) {
  return (
    <Modal visible={Boolean(uri)} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable onPress={onClose} className="flex-1 items-center justify-center bg-black/95 px-3">
        {uri ? <Image source={{ uri }} style={{ width: '100%', aspectRatio: 16 / 9 }} contentFit="contain" /> : null}
        <Text className="mt-4 text-xs font-semibold text-ink-secondary">Toque para fechar</Text>
      </Pressable>
    </Modal>
  );
}
