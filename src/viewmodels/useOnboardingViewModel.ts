import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { STARTER_GAMES_SEED } from '@/database/seed';
import { avatarStorageService, type AvatarSource } from '@/services/media/avatarStorage.service';
import { useProfileStore } from '@/stores/useProfileStore';
import { getSteamPosterUrl } from '@/utils/formatters';

export function useOnboardingViewModel() {
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);
  const isSaving = useProfileStore((s) => s.isSaving);

  const [step, setStep] = useState<0 | 1>(0);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarPreset, setAvatarPreset] = useState('cyber');
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [favoriteGenres, setFavoriteGenres] = useState<string[]>(['Ação', 'RPG', 'Indie']);

  const collagePosters = STARTER_GAMES_SEED.map((g) => ({
    id: g.steamAppId,
    name: g.name,
    posterUrl: getSteamPosterUrl(g.steamAppId),
  }));

  const onNextStep = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setStep(1);
  }, []);

  const onBackStep = useCallback(() => setStep(0), []);

  const onPickAvatarFrom = useCallback(async (source: AvatarSource) => {
    const uri = await avatarStorageService.pickAndPersist(source, avatarUri);
    if (uri) setAvatarUri(uri);
  }, [avatarUri]);

  const onRemoveAvatar = useCallback(() => {
    avatarStorageService.removeFile(avatarUri);
    setAvatarUri(null);
  }, [avatarUri]);

  const onToggleGenre = useCallback((genre: string) => {
    Haptics.selectionAsync().catch(() => {});
    setFavoriteGenres((prev) =>
      prev.includes(genre)
        ? prev.length > 1
          ? prev.filter((item) => item !== genre)
          : prev
        : [...prev.slice(-3), genre],
    );
  }, []);

  const onFinishOnboarding = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const safeName = displayName.trim() || 'Player One';
    await completeOnboarding({
      displayName: safeName,
      username: username.trim() || safeName.toLowerCase().replace(/\s+/g, ''),
      avatarPreset,
      avatarUri,
      favoriteGenres,
    });
    router.replace('/(tabs)');
  }, [avatarPreset, avatarUri, completeOnboarding, displayName, favoriteGenres, username]);

  const onSkipOnboarding = useCallback(async () => {
    await completeOnboarding({
      displayName: 'Player One',
      username: 'player1',
      avatarPreset: 'cyber',
      avatarUri: null,
      favoriteGenres: ['Ação', 'RPG', 'Indie'],
    });
    router.replace('/(tabs)');
  }, [completeOnboarding]);

  return {
    step,
    displayName,
    setDisplayName,
    username,
    setUsername,
    avatarPreset,
    setAvatarPreset,
    avatarUri,
    favoriteGenres,
    collagePosters,
    isSaving,
    onNextStep,
    onBackStep,
    onPickAvatarFrom,
    onRemoveAvatar,
    onToggleGenre,
    onFinishOnboarding,
    onSkipOnboarding,
  };
}
