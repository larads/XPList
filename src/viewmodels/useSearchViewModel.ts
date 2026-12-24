import { useCallback, useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GAME_CATEGORIES, type GameCategory } from '@/config/constants';
import type { GameSummary } from '@/models/game.model';
import { gameRepository } from '@/repositories/game.repository';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useLibraryStore } from '@/stores/useLibraryStore';

export function useSearchViewModel() {
  const logsByAppId = useLibraryStore((s) => s.logsByAppId);
  const isOnline = useCatalogStore((s) => s.isOnline);
  const recentSearches = useCatalogStore((s) => s.recentSearches);
  const { cacheCategoryGames, cacheSearchResults, recordRecentSearch, loadRecentSearches, clearRecentSearches } =
    useCatalogStore.getState();

  const [query, setQueryState] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | null>(null);
  const [results, setResults] = useState<GameSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const applyResults = (games: GameSummary[], cached: boolean) => {
    setResults(games);
    setFromCache(cached);
    setHasSearched(true);
    setIsSearching(false);
  };

  useEffect(() => {
    if (recentSearches.length === 0) void loadRecentSearches();
  }, [loadRecentSearches, recentSearches.length]);

  const setQuery = useCallback((text: string) => {
    setQueryState(text);
    if (text.trim()) setSelectedCategory(null);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setIsSearching(false);
      return;
    }

    const mem = useCatalogStore.getState().searchCache[trimmed.toLowerCase()];
    if (mem) return applyResults(mem, false);

    let cancelled = false;
    gameRepository
      .searchCachedGames(trimmed)
      .then((local) => {
        if (cancelled) return;
        local.length ? applyResults(local, true) : setIsSearching(true);
      })
      .catch(() => !cancelled && setIsSearching(true));

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await gameRepository.searchGamesOfflineFirst(trimmed, controller.signal);
        if (controller.signal.aborted || cancelled) return;
        applyResults(res.games, res.fromCache);
        if (!res.fromCache && res.games.length) cacheSearchResults(trimmed, res.games);
        recordRecentSearch(trimmed);
      } catch {
        if (!controller.signal.aborted && !cancelled) {
          setIsSearching(false);
          setHasSearched(true);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, cacheSearchResults, recordRecentSearch]);

  const onSelectCategory = useCallback(async (category: GameCategory) => {
    Haptics.selectionAsync().catch(() => {});
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setQueryState('');
    setSelectedCategory(category);

    const mem = useCatalogStore.getState().categoryGames[category.id];
    if (mem?.length) return applyResults(mem, false);

    const local = await gameRepository.getCachedGamesByCategory(category);
    if (controller.signal.aborted) return;
    local.length ? applyResults(local, true) : (setResults([]), setIsSearching(true));

    try {
      const res = await gameRepository.getGamesByCategoryOfflineFirst(category, controller.signal);
      if (controller.signal.aborted) return;
      if (res.games.length) {
        applyResults(res.games, res.fromCache);
        cacheCategoryGames(category.id, res.games);
      } else {
        setIsSearching(false);
        setHasSearched(true);
      }
    } catch {
      if (!controller.signal.aborted) {
        setIsSearching(false);
        setHasSearched(true);
      }
    }
  }, [cacheCategoryGames]);

  const onSelectRecentSearch = useCallback((term: string) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedCategory(null);
    setQueryState(term);
  }, []);

  const onClearQuery = useCallback(() => {
    abortRef.current?.abort();
    setQueryState('');
    setSelectedCategory(null);
    setResults([]);
    setHasSearched(false);
    setIsSearching(false);
  }, []);

  const onOpenGame = useCallback(
    (steamAppId: number) => router.push({ pathname: '/game/[id]', params: { id: String(steamAppId) } }),
    [],
  );

  return {
    query,
    setQuery,
    categories: GAME_CATEGORIES.filter((c) => c.id !== 'all'),
    selectedCategory,
    results,
    recentSearches,
    logsByAppId,
    isOnline,
    isSearching,
    fromCache,
    hasSearched,
    onSelectCategory,
    onSelectRecentSearch,
    onClearRecentSearches: clearRecentSearches,
    onClearQuery,
    onOpenGame,
  };
}
