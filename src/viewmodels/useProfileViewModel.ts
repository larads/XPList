import { useCallback, useMemo, useState } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BADGE_COLORS } from '@/config/constants';
import type { UpdateProfileInput } from '@/models/profile.model';
import { avatarStorageService, type AvatarSource } from '@/services/media/avatarStorage.service';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useProfileStore } from '@/stores/useProfileStore';
import { getSteamHeroUrl } from '@/utils/formatters';

export type ProfileTabKey = 'vitrine' | 'jogados' | 'reviews' | 'backlog';

export function useProfileViewModel() {
  const profile = useProfileStore((s) => s.profile);
  const stats = useProfileStore((s) => s.stats);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const isSaving = useProfileStore((s) => s.isSaving);
  const logs = useLibraryStore((s) => s.logs);
  const toggleShowcase = useLibraryStore((s) => s.toggleShowcase);

  const [activeTab, setActiveTab] = useState<ProfileTabKey>('vitrine');
  const [editModalVisible, setEditModalVisible] = useState(false);

  const showcaseGames = useMemo(
    () => logs.filter((l) => l.isShowcased).sort((a, b) => a.showcaseOrder - b.showcaseOrder),
    [logs],
  );
  const playedGames = useMemo(
    () => logs.filter((l) => l.status === 'playing' || l.status === 'completed'),
    [logs],
  );
  const reviewedGames = useMemo(() => logs.filter((l) => Boolean(l.review?.trim())), [logs]);
  const backlogGames = useMemo(() => logs.filter((l) => l.status === 'backlog'), [logs]);

  const bannerImageUrl = useMemo(
    () =>
      profile?.bannerGameId
        ? getSteamHeroUrl(profile.bannerGameId)
        : showcaseGames[0]?.game.heroImageUrl ?? getSteamHeroUrl(1245620),
    [profile?.bannerGameId, showcaseGames],
  );

  const highlightPills = useMemo(() => {
    const pills = showcaseGames.slice(0, 3).map((item, i) => ({
      id: `game-${item.steamAppId}`,
      label: item.game.name.length > 16 ? `${item.game.name.slice(0, 15)}…` : item.game.name,
      color: BADGE_COLORS[i % BADGE_COLORS.length],
      steamAppId: item.steamAppId as number | null,
    }));

    return pills.length
      ? pills
      : (profile?.favoriteGenres ?? ['Ação', 'RPG', 'Indie']).slice(0, 3).map((genre, i) => ({
          id: `genre-${genre}`,
          label: genre,
          color: BADGE_COLORS[i % BADGE_COLORS.length],
          steamAppId: null,
        }));
  }, [profile?.favoriteGenres, showcaseGames]);

  const onSelectTab = useCallback((tab: ProfileTabKey) => {
    Haptics.selectionAsync().catch(() => {});
    setActiveTab(tab);
  }, []);

  const onSaveProfile = useCallback(async (input: UpdateProfileInput) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await updateProfile(input);
    setEditModalVisible(false);
  }, [updateProfile]);

  const onPickAvatarFrom = useCallback(async (source: AvatarSource) => {
    const uri = await avatarStorageService.pickAndPersist(source, profile?.avatarUri);
    if (!uri) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await updateProfile({ avatarUri: uri });
  }, [profile?.avatarUri, updateProfile]);

  const onRemoveAvatarPhoto = useCallback(async () => {
    avatarStorageService.removeFile(profile?.avatarUri);
    await updateProfile({ avatarUri: null });
  }, [profile?.avatarUri, updateProfile]);

  const onChangeAvatarPhoto = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    avatarStorageService.promptSource(
      Boolean(profile?.avatarUri),
      (source) => void onPickAvatarFrom(source),
      () => void onRemoveAvatarPhoto(),
    );
  }, [onPickAvatarFrom, onRemoveAvatarPhoto, profile?.avatarUri]);

  const onUnpinShowcase = useCallback(async (steamAppId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    await toggleShowcase(steamAppId);
  }, [toggleShowcase]);

  const onOpenGame = useCallback(
    (steamAppId: number) => router.push({ pathname: '/game/[id]', params: { id: String(steamAppId) } }),
    [],
  );

  const onExploreToShowcase = useCallback(() => router.push('/(tabs)/search'), []);

  return {
    profile,
    stats,
    activeTab,
    showcaseGames,
    playedGames,
    reviewedGames,
    backlogGames,
    bannerImageUrl,
    highlightPills,
    editModalVisible,
    setEditModalVisible,
    isSaving,
    onSelectTab,
    onSaveProfile,
    onChangeAvatarPhoto,
    onUnpinShowcase,
    onOpenGame,
    onExploreToShowcase,
  };
}
