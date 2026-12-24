import { useCallback, useMemo, useState } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import type { GameStatusKey } from '@/config/constants';
import type { GameLogWithGame } from '@/models/library.model';
import { useLibraryStore } from '@/stores/useLibraryStore';

export type LibraryFilterKey = 'all' | 'favorites' | 'showcased' | GameStatusKey;
export type LibrarySortKey = 'recent' | 'rating' | 'alpha';
export type LibraryMode = 'collection' | 'lists';

const FILTER_PREDICATES: Record<LibraryFilterKey, (item: GameLogWithGame) => boolean> = {
  all: () => true,
  favorites: (item) => item.isFavorite,
  showcased: (item) => item.isShowcased,
  playing: (item) => item.status === 'playing',
  completed: (item) => item.status === 'completed',
  backlog: (item) => item.status === 'backlog',
  paused: (item) => item.status === 'paused',
  dropped: (item) => item.status === 'dropped',
};

const SORT_COMPARATORS: Record<LibrarySortKey, (a: GameLogWithGame, b: GameLogWithGame) => number> = {
  recent: (a, b) => b.updatedAt - a.updatedAt,
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
  alpha: (a, b) => a.game.name.localeCompare(b.game.name, 'pt-BR'),
};

const NEXT_SORT: Record<LibrarySortKey, LibrarySortKey> = {
  recent: 'rating',
  rating: 'alpha',
  alpha: 'recent',
};

export function useLibraryViewModel() {
  const logs = useLibraryStore((s) => s.logs);
  const customLists = useLibraryStore((s) => s.customLists);
  const deleteGameLog = useLibraryStore((s) => s.deleteGameLog);
  const createCustomList = useLibraryStore((s) => s.createCustomList);
  const deleteCustomList = useLibraryStore((s) => s.deleteCustomList);
  const isMutating = useLibraryStore((s) => s.isMutating);

  const [mode, setMode] = useState<LibraryMode>('collection');
  const [activeFilter, setActiveFilter] = useState<LibraryFilterKey>('all');
  const [sortBy, setSortBy] = useState<LibrarySortKey>('recent');
  const [createListVisible, setCreateListVisible] = useState(false);

  const filteredLogs = useMemo(
    () => logs.filter(FILTER_PREDICATES[activeFilter]).sort(SORT_COMPARATORS[sortBy]),
    [activeFilter, logs, sortBy],
  );

  const filterCounts = useMemo(
    () =>
      Object.fromEntries(
        (Object.keys(FILTER_PREDICATES) as LibraryFilterKey[]).map((key) => [
          key,
          logs.filter(FILTER_PREDICATES[key]).length,
        ]),
      ) as Record<LibraryFilterKey, number>,
    [logs],
  );

  const hapticTap = () => Haptics.selectionAsync().catch(() => {});

  const onChangeMode = useCallback((next: LibraryMode) => {
    hapticTap();
    setMode(next);
  }, []);

  const onSelectFilter = useCallback((filter: LibraryFilterKey) => {
    hapticTap();
    setActiveFilter(filter);
  }, []);

  const onCycleSort = useCallback(() => {
    hapticTap();
    setSortBy((prev) => NEXT_SORT[prev]);
  }, []);

  const onOpenGame = useCallback(
    (steamAppId: number) => router.push({ pathname: '/game/[id]', params: { id: String(steamAppId) } }),
    [],
  );

  const onExploreGames = useCallback(() => router.push('/(tabs)/search'), []);

  const onRemoveGame = useCallback(async (steamAppId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await deleteGameLog(steamAppId);
  }, [deleteGameLog]);

  const onCreateList = useCallback(async (name: string, description: string, accentColor: string) => {
    if (!name.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await createCustomList(name, description || null, accentColor);
    setCreateListVisible(false);
  }, [createCustomList]);

  const onDeleteList = useCallback(async (listId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await deleteCustomList(listId);
  }, [deleteCustomList]);

  return {
    mode,
    activeFilter,
    sortBy,
    filteredLogs,
    filterCounts,
    customLists,
    isMutating,
    createListVisible,
    setCreateListVisible,
    onChangeMode,
    onSelectFilter,
    onCycleSort,
    onOpenGame,
    onExploreGames,
    onRemoveGame,
    onCreateList,
    onDeleteList,
  };
}
