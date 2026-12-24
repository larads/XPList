import { useCallback, useEffect, useMemo } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GAME_CATEGORIES } from '@/config/constants';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProfileStore } from '@/stores/useProfileStore';

export function useHomeViewModel() {
  const profile = useProfileStore((s) => s.profile);
  const logsByAppId = useLibraryStore((s) => s.logsByAppId);

  const feeds = useCatalogStore((s) => s.feeds);
  const activeCategoryId = useCatalogStore((s) => s.activeCategoryId);
  const categoryGames = useCatalogStore((s) => s.categoryGames);
  const isOnline = useCatalogStore((s) => s.isOnline);
  const isLoadingFeeds = useCatalogStore((s) => s.isLoadingFeeds);
  const isRefreshingFeeds = useCatalogStore((s) => s.isRefreshingFeeds);
  const isLoadingCategory = useCatalogStore((s) => s.isLoadingCategory);
  const loadHomeFeeds = useCatalogStore((s) => s.loadHomeFeeds);
  const selectCategory = useCatalogStore((s) => s.selectCategory);

  useEffect(() => {
    if (!feeds) {
      loadHomeFeeds();
    }
  }, [feeds, loadHomeFeeds]);

  const activeCategory = useMemo(
    () => GAME_CATEGORIES.find((c) => c.id === activeCategoryId) ?? GAME_CATEGORIES[0],
    [activeCategoryId],
  );

  const spotlightGames = useMemo(() => feeds?.spotlight ?? [], [feeds]);
  const trendingGames = useMemo(() => {
    if (activeCategoryId !== 'all') {
      return categoryGames[activeCategoryId] ?? [];
    }
    return feeds?.trending ?? [];
  }, [activeCategoryId, categoryGames, feeds]);

  const specialsGames = useMemo(() => feeds?.specials ?? [], [feeds]);
  const newReleases = useMemo(() => feeds?.newReleases ?? [], [feeds]);

  const onSelectCategory = useCallback(
    (categoryId: string) => {
      Haptics.selectionAsync().catch(() => {});
      selectCategory(categoryId);
    },
    [selectCategory],
  );

  const onRefresh = useCallback(() => {
    loadHomeFeeds({ forceRefresh: true });
    if (activeCategoryId !== 'all') {
      selectCategory(activeCategoryId);
    }
  }, [activeCategoryId, loadHomeFeeds, selectCategory]);

  const onOpenGame = useCallback((steamAppId: number) => {
    router.push({ pathname: '/game/[id]', params: { id: String(steamAppId) } });
  }, []);

  const onOpenSearch = useCallback(() => {
    router.push('/(tabs)/search');
  }, []);

  const onOpenProfile = useCallback(() => {
    router.push('/(tabs)/profile');
  }, []);

  return {
    profile,
    categories: GAME_CATEGORIES,
    activeCategory,
    activeCategoryId,
    spotlightGames,
    trendingGames,
    specialsGames,
    newReleases,
    logsByAppId,
    isOnline,
    isFromCache: feeds?.fromCache ?? false,
    isLoading: isLoadingFeeds && !feeds,
    isRefreshing: isRefreshingFeeds,
    isLoadingCategory,
    onSelectCategory,
    onRefresh,
    onOpenGame,
    onOpenSearch,
    onOpenProfile,
  };
}
