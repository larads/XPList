import React from 'react';
import { Alert, Dimensions, FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowUpDown, Bookmark, Layers, Plus, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/config/constants';
import { GamePosterCard } from '@/components/game/GamePosterCard';
import { GamePosterImage } from '@/components/game/GamePosterImage';
import { CreateListModal } from '@/components/profile/CreateListModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { PillChip } from '@/components/ui/PillChip';
import { cn } from '@/utils/cn';
import {
  useLibraryViewModel,
  type LibraryFilterKey,
  type LibraryMode,
  type LibrarySortKey,
} from '@/viewmodels/useLibraryViewModel';

const GRID_W = Math.floor((Dimensions.get('window').width - 40 - 14) / 2);

const FILTERS: { key: LibraryFilterKey; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'playing', label: 'Jogando' },
  { key: 'completed', label: 'Zerados' },
  { key: 'backlog', label: 'Quero Jogar' },
  { key: 'showcased', label: 'Vitrine' },
  { key: 'favorites', label: 'Favoritos' },
  { key: 'paused', label: 'Pausados' },
  { key: 'dropped', label: 'Dropados' },
];

const SORT_LABELS: Record<LibrarySortKey, string> = {
  recent: 'Recentes',
  rating: 'Maior Nota',
  alpha: 'A–Z',
};

const MODES: { key: LibraryMode; label: string }[] = [
  { key: 'collection', label: 'Minha Coleção' },
  { key: 'lists', label: 'Listas' },
];

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const vm = useLibraryViewModel();

  const confirmAction = (title: string, message: string, onConfirm: () => void) =>
    Alert.alert(title, message, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: onConfirm },
    ]);

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top + 12 }}>
      <View className="flex-row items-center justify-between px-5 pb-3">
        <View>
          <Text className="text-2xl font-black tracking-tight text-ink-primary">Minha Lista</Text>
          <Text className="mt-0.5 text-xs text-ink-secondary">
            {vm.filterCounts.all} {vm.filterCounts.all === 1 ? 'jogo' : 'jogos'} offline
          </Text>
        </View>

        {vm.mode === 'collection' ? (
          <Pressable onPress={vm.onCycleSort} className="flex-row items-center gap-1.5 rounded-full border border-white/10 bg-surface px-3.5 py-2">
            <ArrowUpDown size={14} color={COLORS.accentGold} />
            <Text className="text-xs font-bold text-ink-primary">{SORT_LABELS[vm.sortBy]}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => vm.setCreateListVisible(true)} className="flex-row items-center gap-1.5 rounded-full bg-accent px-4 py-2">
            <Plus size={15} color="#fff" />
            <Text className="text-xs font-bold text-white">Nova Lista</Text>
          </Pressable>
        )}
      </View>

      <View className="mx-5 mb-4 flex-row rounded-2xl border border-white/10 bg-surface p-1">
        {MODES.map(({ key, label }) => (
          <Pressable
            key={key}
            onPress={() => vm.onChangeMode(key)}
            className={cn('flex-1 items-center rounded-xl py-2.5', vm.mode === key && 'bg-accent')}
          >
            <Text className={cn('text-xs font-extrabold', vm.mode === key ? 'text-white' : 'text-ink-secondary')}>
              {key === 'lists' ? `${label} (${vm.customLists.length})` : label}
            </Text>
          </Pressable>
        ))}
      </View>

      {vm.mode === 'collection' ? (
        <>
          <View className="mb-4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              {FILTERS.map((opt) => (
                <PillChip
                  key={opt.key}
                  label={opt.label}
                  count={vm.filterCounts[opt.key]}
                  active={vm.activeFilter === opt.key}
                  variant={opt.key === 'showcased' || opt.key === 'all' ? 'gold' : 'violet'}
                  onPress={() => vm.onSelectFilter(opt.key)}
                />
              ))}
            </ScrollView>
          </View>

          <FlatList
            data={vm.filteredLogs}
            numColumns={2}
            keyExtractor={(item) => `lib-${item.steamAppId}`}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 20 }}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 115 }}
            ListEmptyComponent={
              <EmptyState
                icon={<Bookmark size={26} color={COLORS.accentGold} />}
                title={vm.filterCounts.all === 0 ? 'Sua coleção está vazia' : 'Nenhum jogo neste filtro'}
                description="Explore jogos da Steam, dê sua nota em estrelas e adicione seus favoritos à vitrine do perfil."
                actionLabel="Explorar Jogos"
                onAction={vm.onExploreGames}
                className="mt-6"
              />
            }
            renderItem={({ item }) => (
              <GamePosterCard
                game={item.game}
                userLog={item}
                width={GRID_W}
                onPress={() => vm.onOpenGame(item.steamAppId)}
                onLongPress={() => confirmAction('Remover da Lista', `Remover "${item.game.name}"?`, () => vm.onRemoveGame(item.steamAppId))}
              />
            )}
          />
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 115 }}>
          {vm.customLists.length === 0 ? (
            <EmptyState
              icon={<Layers size={26} color={COLORS.accentBright} />}
              title="Crie listas temáticas"
              description='Organize seus jogos em listas como "Top RPGs" ou "Platinados".'
              actionLabel="Criar Primeira Lista"
              onAction={() => vm.setCreateListVisible(true)}
              className="mt-6"
            />
          ) : (
            vm.customLists.map((list) => (
              <View key={list.id} className="mb-4 rounded-3xl border border-white/10 bg-surface/90 p-4">
                <View className="flex-row items-start justify-between">
                  <View className="mr-3 flex-1 flex-row items-center gap-2.5">
                    <View className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: list.accentColor }} />
                    <View className="flex-1">
                      <Text className="text-base font-black text-ink-primary">{list.name}</Text>
                      {list.description ? <Text className="mt-0.5 text-xs text-ink-secondary">{list.description}</Text> : null}
                    </View>
                  </View>
                  <Pressable
                    onPress={() => confirmAction('Excluir Lista', `Excluir "${list.name}"?`, () => vm.onDeleteList(list.id))}
                    className="h-8 w-8 items-center justify-center rounded-full bg-white/[0.06]"
                  >
                    <Trash2 size={14} color={COLORS.inkMuted} />
                  </Pressable>
                </View>

                {list.games.length === 0 ? (
                  <Text className="mt-3 text-xs italic text-ink-muted">
                    Abra qualquer jogo e toque no botão de lista para adicionar aqui.
                  </Text>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3.5" contentContainerStyle={{ gap: 10 }}>
                    {list.games.map((game) => (
                      <Pressable key={`${list.id}-${game.steamAppId}`} onPress={() => vm.onOpenGame(game.steamAppId)} className="w-20">
                        <View className="h-28 w-20 overflow-hidden rounded-xl border border-white/10 bg-surface-elevated">
                          <GamePosterImage steamAppId={game.steamAppId} primaryUrl={game.posterUrl} fallbackUrl={game.headerImageUrl} style={{ width: 80, height: 112 }} />
                        </View>
                        <Text numberOfLines={1} className="mt-1 text-[10px] font-semibold text-ink-secondary">{game.name}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      <CreateListModal visible={vm.createListVisible} isSaving={vm.isMutating} onClose={() => vm.setCreateListVisible(false)} onCreate={vm.onCreateList} />
    </View>
  );
}
