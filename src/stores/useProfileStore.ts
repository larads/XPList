import { create } from 'zustand';
import type {
  ProfileStats,
  UpdateProfileInput,
  UserProfile,
} from '@/models/profile.model';
import { profileRepository } from '@/repositories/profile.repository';

interface ProfileState {
  profile: UserProfile | null;
  stats: ProfileStats;
  isHydrated: boolean;
  isSaving: boolean;

  hydrateProfile: () => Promise<void>;
  refreshStats: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<UserProfile>;
  completeOnboarding: (input: {
    displayName: string;
    username: string;
    avatarPreset: string;
    avatarUri?: string | null;
    favoriteGenres: string[];
  }) => Promise<UserProfile>;
}

const EMPTY_STATS: ProfileStats = {
  totalGames: 0,
  completedGames: 0,
  playingGames: 0,
  backlogGames: 0,
  totalReviews: 0,
  totalFavorites: 0,
  totalHours: 0,
  averageRating: null,
};

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  stats: EMPTY_STATS,
  isHydrated: false,
  isSaving: false,

  hydrateProfile: async () => {
    const [profile, stats] = await Promise.all([
      profileRepository.getProfile(),
      profileRepository.getProfileStats(),
    ]);
    set({ profile, stats, isHydrated: true });
  },

  refreshStats: async () => {
    const stats = await profileRepository.getProfileStats();
    set({ stats });
  },

  updateProfile: async (input) => {
    set({ isSaving: true });
    try {
      const updated = await profileRepository.updateProfile(input);
      set({ profile: updated, isSaving: false });
      return updated;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },

  completeOnboarding: async (input) => {
    set({ isSaving: true });
    try {
      const updated = await profileRepository.updateProfile({
        ...input,
        onboardingCompleted: true,
      });
      set({ profile: updated, isSaving: false });
      return updated;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },
}));
