import { useCallback, useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import type { GameDetail, GameMovie } from '@/models/game.model';
import type { LogGameInput } from '@/models/library.model';
import { gameRepository } from '@/repositories/game.repository';
import { useCatalogStore } from '@/stores/useCatalogStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProfileStore } from '@/stores/useProfileStore';

export function useGameDetailViewModel(steamAppId: number) {
  const isOnline = useCatalogStore((s) => s.isOnline);
  const existingLog = useLibraryStore((s) => s.logsByAppId[steamAppId] ?? null);
  const customLists = useLibraryStore((s) => s.customLists);
  const saveGameLog = useLibraryStore((s) => s.saveGameLog);
  const toggleShowcase = useLibraryStore((s) => s.toggleShowcase);
  const deleteGameLog = useLibraryStore((s) => s.deleteGameLog);
  const toggleGameInCustomList = useLibraryStore((s) => s.toggleGameInCustomList);
  const isMutating = useLibraryStore((s) => s.isMutating);

  const profile = useProfileStore((s) => s.profile);
  const updateProfile = useProfileStore((s) => s.updateProfile);

  const [detail, setDetail] = useState<GameDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncingDetails, setIsSyncingDetails] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [activeMovie, setActiveMovie] = useState<GameMovie | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [listPickerVisible, setListPickerVisible] = useState(false);
  const [selectedScreenshotUrl, setSelectedScreenshotUrl] = useState<string | null>(null);

  const loadDetails = useCallback(
    async (forceRefresh = false) => {
      if (!Number.isFinite(steamAppId) || steamAppId <= 0) {
        setIsLoading(false);
        return;
      }

      // Offline-first: render local SQLite cache immediately before hitting Steam API
      const cached = await gameRepository.getCachedGameDetail(steamAppId);
      if (cached) {
        setDetail(cached);
        setIsLoading(false);
        setIsSyncingDetails(true);
      } else {
        setIsLoading(true);
      }

      const res = await gameRepository.getGameDetailOfflineFirst(steamAppId, { forceRefresh });
      if (res.detail) {
        setDetail(res.detail);
      }
      setFromCache(res.fromCache);
      setIsLoading(false);
      setIsSyncingDetails(false);
    },
    [steamAppId],
  );

  useEffect(() => {
    loadDetails(false);
  }, [loadDetails]);

  const primaryMovie = useMemo(() => {
    if (!detail || detail.movies.length === 0) return null;
    return detail.movies.find((m) => m.highlight) ?? detail.movies[0];
  }, [detail]);

  const isCurrentProfileBanner = profile?.bannerGameId === steamAppId;

  const onPlayMovie = useCallback((movie: GameMovie) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setActiveMovie(movie);
  }, []);

  const onCloseVideo = useCallback(() => {
    setActiveMovie(null);
  }, []);

  const onToggleDescription = useCallback(() => {
    setIsDescriptionExpanded((prev) => !prev);
  }, []);

  const onOpenLogModal = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setLogModalVisible(true);
  }, []);

  const onCloseLogModal = useCallback(() => {
    setLogModalVisible(false);
  }, []);

  const onSaveLog = useCallback(
    async (input: LogGameInput) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      await saveGameLog(input, detail ?? undefined);
      setLogModalVisible(false);
    },
    [detail, saveGameLog],
  );

  const onDeleteLog = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await deleteGameLog(steamAppId);
    setLogModalVisible(false);
  }, [deleteGameLog, steamAppId]);

  const onToggleShowcase = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await toggleShowcase(steamAppId, detail ?? undefined);
  }, [detail, steamAppId, toggleShowcase]);

  const onSetAsProfileBanner = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (detail) {
      await gameRepository.upsertGameDetail(detail);
    }
    await updateProfile({ bannerGameId: steamAppId });
  }, [detail, steamAppId, updateProfile]);

  const onToggleInCustomList = useCallback(
    async (listId: number) => {
      Haptics.selectionAsync().catch(() => {});
      await toggleGameInCustomList(listId, steamAppId, detail ?? undefined);
    },
    [detail, steamAppId, toggleGameInCustomList],
  );

  const onGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  }, []);

  return {
    detail,
    existingLog,
    customLists,
    primaryMovie,
    activeMovie,
    isOnline,
    isLoading,
    isSyncingDetails,
    isMutating,
    fromCache,
    isCurrentProfileBanner,
    isDescriptionExpanded,
    logModalVisible,
    listPickerVisible,
    setListPickerVisible,
    selectedScreenshotUrl,
    setSelectedScreenshotUrl,
    onRefresh: () => loadDetails(true),
    onPlayMovie,
    onCloseVideo,
    onToggleDescription,
    onOpenLogModal,
    onCloseLogModal,
    onSaveLog,
    onDeleteLog,
    onToggleShowcase,
    onSetAsProfileBanner,
    onToggleInCustomList,
    onGoBack,
  };
}
