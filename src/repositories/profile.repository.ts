import { eq } from 'drizzle-orm';
import { db } from '@/database/client';
import { userGameLogsTable, userProfileTable, type UserProfileRow } from '@/database/schema';
import type { ProfileStats, UpdateProfileInput, UserProfile } from '@/models/profile.model';
import { normalizeUsername } from '@/utils/formatters';

const DEFAULT_PROFILE = {
  id: 1,
  displayName: 'Player One',
  username: 'player1',
  bio: 'Meu diário pessoal de jogos, reviews e favoritos.',
  location: 'Brasil',
  avatarPreset: 'cyber',
  bannerGameId: 1245620,
  favoriteGenresJson: JSON.stringify(['Ação', 'RPG', 'Indie']),
  onboardingCompleted: false,
};

function parseGenres(raw: string): string[] {
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

const mapProfileRow = (row: UserProfileRow): UserProfile => ({
  id: row.id,
  displayName: row.displayName,
  username: row.username,
  bio: row.bio,
  location: row.location,
  avatarPreset: row.avatarPreset,
  avatarUri: row.avatarUri ?? null,
  bannerGameId: row.bannerGameId,
  favoriteGenres: parseGenres(row.favoriteGenresJson),
  onboardingCompleted: row.onboardingCompleted,
  updatedAt: row.updatedAt,
});

export class ProfileRepository {
  async getProfile(): Promise<UserProfile> {
    await db
      .insert(userProfileTable)
      .values({ ...DEFAULT_PROFILE, updatedAt: Date.now() })
      .onConflictDoNothing({ target: userProfileTable.id });

    const [row] = await db.select().from(userProfileTable).where(eq(userProfileTable.id, 1)).limit(1);
    return mapProfileRow(row);
  }

  async updateProfile(input: UpdateProfileInput): Promise<UserProfile> {
    const current = await this.getProfile();
    await db
      .update(userProfileTable)
      .set({
        displayName: input.displayName?.trim() || current.displayName,
        username: input.username != null ? normalizeUsername(input.username) : current.username,
        bio: input.bio?.trim() ?? current.bio,
        location: input.location?.trim() ?? current.location,
        avatarPreset: input.avatarPreset ?? current.avatarPreset,
        avatarUri: input.avatarUri === undefined ? current.avatarUri : input.avatarUri,
        bannerGameId: input.bannerGameId === undefined ? current.bannerGameId : input.bannerGameId,
        favoriteGenresJson: JSON.stringify(input.favoriteGenres ?? current.favoriteGenres),
        onboardingCompleted: input.onboardingCompleted ?? current.onboardingCompleted,
        updatedAt: Date.now(),
      })
      .where(eq(userProfileTable.id, 1));

    return this.getProfile();
  }

  async getProfileStats(): Promise<ProfileStats> {
    const logs = await db.select().from(userGameLogsTable);
    const rated = logs.filter((l) => (l.rating ?? 0) > 0);
    const ratingSum = rated.reduce((sum, l) => sum + (l.rating ?? 0), 0);

    return {
      totalGames: logs.length,
      completedGames: logs.filter((l) => l.status === 'completed').length,
      playingGames: logs.filter((l) => l.status === 'playing').length,
      backlogGames: logs.filter((l) => l.status === 'backlog').length,
      totalReviews: logs.filter((l) => Boolean(l.review?.trim())).length,
      totalFavorites: logs.filter((l) => l.isFavorite).length,
      totalHours: logs.reduce((sum, l) => sum + Math.max(l.hoursPlayed ?? 0, 0), 0),
      averageRating: rated.length > 0 ? Number((ratingSum / rated.length).toFixed(1)) : null,
    };
  }
}

export const profileRepository = new ProfileRepository();
