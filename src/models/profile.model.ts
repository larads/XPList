export interface UserProfile {
  id: number;
  displayName: string;
  username: string;
  bio: string;
  location: string;
  avatarPreset: string;
  avatarUri: string | null;
  bannerGameId: number | null;
  favoriteGenres: string[];
  onboardingCompleted: boolean;
  updatedAt: number;
}

export interface ProfileStats {
  totalGames: number;
  completedGames: number;
  playingGames: number;
  backlogGames: number;
  totalReviews: number;
  totalFavorites: number;
  totalHours: number;
  averageRating: number | null;
}

export interface UpdateProfileInput {
  displayName?: string;
  username?: string;
  bio?: string;
  location?: string;
  avatarPreset?: string;
  avatarUri?: string | null;
  bannerGameId?: number | null;
  favoriteGenres?: string[];
  onboardingCompleted?: boolean;
}
