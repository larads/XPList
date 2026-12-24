import { desc, eq, sql } from 'drizzle-orm';
import { STEAM_CONFIG, type GameCategory } from '@/config/constants';
import { db } from '@/database/client';
import { gamesCacheTable, recentSearchesTable, type GameCacheRow } from '@/database/schema';
import type {
  FeedTag,
  GameDetail,
  GameMovie,
  GamePlatforms,
  GameScreenshot,
  GameSummary,
  HomeFeeds,
} from '@/models/game.model';
import type { IGameCatalogService } from '@/services/steam/gameCatalog.interface';
import { steamApiService } from '@/services/steam/steamApi.service';

const parseJson = <T>(raw: string | null | undefined, fallback: T): T => {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const mapRowToGameSummary = (row: GameCacheRow): GameSummary => ({
  steamAppId: row.steamAppId,
  name: row.name,
  shortDescription: row.shortDescription,
  posterUrl: row.posterUrl,
  headerImageUrl: row.headerImageUrl,
  heroImageUrl: row.heroImageUrl,
  genres: parseJson<string[]>(row.genresJson, []),
  metacriticScore: row.metacriticScore,
  recommendationsTotal: row.recommendationsTotal,
  priceFormatted: row.priceFormatted,
  discountPercent: row.discountPercent,
  isFree: row.isFree,
  releaseDate: row.releaseDate,
  platforms: parseJson<GamePlatforms>(row.platformsJson, { windows: true, mac: false, linux: false }),
  feedTags: parseJson<FeedTag[]>(row.feedTagsJson, []),
});

export const mapRowToGameDetail = (row: GameCacheRow): GameDetail => ({
  ...mapRowToGameSummary(row),
  detailedDescription: row.detailedDescription || row.shortDescription,
  developers: parseJson<string[]>(row.developersJson, []),
  publishers: parseJson<string[]>(row.publishersJson, []),
  movies: parseJson<GameMovie[]>(row.moviesJson, []),
  screenshots: parseJson<GameScreenshot[]>(row.screenshotsJson, []),
  detailsFetchedAt: row.detailsFetchedAt,
});

const toSummaryRow = (game: GameSummary, now: number) => ({
  steamAppId: game.steamAppId,
  name: game.name,
  shortDescription: game.shortDescription,
  detailedDescription: game.shortDescription,
  posterUrl: game.posterUrl,
  headerImageUrl: game.headerImageUrl,
  heroImageUrl: game.heroImageUrl,
  genresJson: JSON.stringify(game.genres),
  developersJson: '[]',
  publishersJson: '[]',
  releaseDate: game.releaseDate,
  metacriticScore: game.metacriticScore,
  recommendationsTotal: game.recommendationsTotal,
  priceFormatted: game.priceFormatted,
  discountPercent: game.discountPercent,
  isFree: game.isFree,
  platformsJson: JSON.stringify(game.platforms),
  moviesJson: '[]',
  screenshotsJson: '[]',
  feedTagsJson: JSON.stringify(game.feedTags),
  detailsFetchedAt: null,
  updatedAt: now,
});

export class GameRepository {
  constructor(private readonly catalogService: IGameCatalogService = steamApiService) {}

  upsertGameSummary = (game: GameSummary) => this.upsertGamesBatch([game]);

  async upsertGamesBatch(games: GameSummary[]): Promise<void> {
    if (games.length === 0) return;
    const now = Date.now();
    const deduped = new Map<number, GameSummary>();

    for (const game of games) {
      const prev = deduped.get(game.steamAppId);
      deduped.set(game.steamAppId, {
        ...game,
        genres: prev?.genres.length ? prev.genres : game.genres,
        feedTags: [...new Set([...(prev?.feedTags ?? []), ...game.feedTags])],
      });
    }

    await db.transaction(async (tx) => {
      for (const game of deduped.values()) {
        const row = toSummaryRow(game, now);
        await tx
          .insert(gamesCacheTable)
          .values(row)
          .onConflictDoUpdate({
            target: gamesCacheTable.steamAppId,
            set: {
              name: row.name,
              shortDescription: sql`CASE WHEN length(${gamesCacheTable.shortDescription}) > 0 THEN ${gamesCacheTable.shortDescription} ELSE ${row.shortDescription} END`,
              posterUrl: row.posterUrl,
              headerImageUrl: row.headerImageUrl,
              heroImageUrl: row.heroImageUrl,
              genresJson: sql`CASE WHEN ${gamesCacheTable.genresJson} != '[]' THEN ${gamesCacheTable.genresJson} ELSE ${row.genresJson} END`,
              metacriticScore: sql`COALESCE(${row.metacriticScore}, ${gamesCacheTable.metacriticScore})`,
              priceFormatted: sql`COALESCE(${row.priceFormatted}, ${gamesCacheTable.priceFormatted})`,
              discountPercent: row.discountPercent,
              isFree: row.isFree,
              feedTagsJson: sql`CASE WHEN ${row.feedTagsJson} != '[]' THEN ${row.feedTagsJson} ELSE ${gamesCacheTable.feedTagsJson} END`,
              updatedAt: now,
            },
          });
      }
    });
  }

  async upsertGameDetail(detail: GameDetail): Promise<void> {
    const now = Date.now();
    const [existing] = await db
      .select({ feedTagsJson: gamesCacheTable.feedTagsJson })
      .from(gamesCacheTable)
      .where(eq(gamesCacheTable.steamAppId, detail.steamAppId))
      .limit(1);

    const payload = {
      ...toSummaryRow(detail, now),
      detailedDescription: detail.detailedDescription,
      developersJson: JSON.stringify(detail.developers),
      publishersJson: JSON.stringify(detail.publishers),
      moviesJson: JSON.stringify(detail.movies),
      screenshotsJson: JSON.stringify(detail.screenshots),
      feedTagsJson: JSON.stringify([...new Set([...parseJson<FeedTag[]>(existing?.feedTagsJson, []), ...detail.feedTags])]),
      detailsFetchedAt: detail.detailsFetchedAt ?? now,
    };

    await db
      .insert(gamesCacheTable)
      .values(payload)
      .onConflictDoUpdate({ target: gamesCacheTable.steamAppId, set: payload });
  }

  async getCachedHomeFeeds(): Promise<HomeFeeds> {
    const rows = await db.select().from(gamesCacheTable).orderBy(desc(gamesCacheTable.updatedAt)).limit(80);
    const all = rows.map(mapRowToGameSummary);
    const byTag = (tag: FeedTag, limit: number) => {
      const matches = all.filter((g) => g.feedTags.includes(tag));
      return (matches.length ? matches : all).slice(0, limit);
    };

    return {
      spotlight: byTag('spotlight', 5),
      trending: byTag('trending', 15),
      specials: byTag('specials', 12),
      newReleases: byTag('new_releases', 12),
      fromCache: true,
    };
  }

  async syncHomeFeeds(signal?: AbortSignal): Promise<HomeFeeds> {
    try {
      const live = await this.catalogService.getFeaturedFeeds(signal);
      void this.upsertGamesBatch([...live.spotlight, ...live.trending, ...live.specials, ...live.newReleases]).catch(() => {});
      return { ...live, fromCache: false };
    } catch {
      return this.getCachedHomeFeeds();
    }
  }

  async getCachedGameDetail(appId: number): Promise<GameDetail | null> {
    const [row] = await db.select().from(gamesCacheTable).where(eq(gamesCacheTable.steamAppId, appId)).limit(1);
    return row ? mapRowToGameDetail(row) : null;
  }

  async getGameDetailOfflineFirst(
    appId: number,
    options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
  ): Promise<{ detail: GameDetail | null; fromCache: boolean }> {
    const cached = await this.getCachedGameDetail(appId);
    const isFresh = cached?.detailsFetchedAt != null && Date.now() - cached.detailsFetchedAt < STEAM_CONFIG.DETAILS_CACHE_TTL_MS;
    if (cached && isFresh && !options.forceRefresh) return { detail: cached, fromCache: true };

    try {
      const fresh = await this.catalogService.getGameDetails(appId, options.signal);
      if (fresh) {
        void this.upsertGameDetail(fresh).catch(() => {});
        return { detail: fresh, fromCache: false };
      }
    } catch {
      // Fallback to SQLite cache
    }

    return { detail: cached, fromCache: true };
  }

  async searchCachedGames(query: string): Promise<GameSummary[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const pattern = `%${trimmed.toLowerCase()}%`;
    const rows = await db
      .select()
      .from(gamesCacheTable)
      .where(sql`lower(${gamesCacheTable.name}) LIKE ${pattern}`)
      .orderBy(desc(gamesCacheTable.updatedAt))
      .limit(20);
    return rows.map(mapRowToGameSummary);
  }

  async searchGamesOfflineFirst(
    query: string,
    signal?: AbortSignal,
  ): Promise<{ games: GameSummary[]; fromCache: boolean }> {
    const trimmed = query.trim();
    if (!trimmed) return { games: [], fromCache: true };
    void this.saveRecentSearch(trimmed).catch(() => {});

    try {
      const games = await this.catalogService.searchGames(trimmed, signal);
      void this.upsertGamesBatch(games.slice(0, 20)).catch(() => {});
      return { games, fromCache: false };
    } catch (err: unknown) {
      if (signal?.aborted) throw err;
      return { games: await this.searchCachedGames(trimmed), fromCache: true };
    }
  }

  async getCachedGamesByCategory(category: GameCategory): Promise<GameSummary[]> {
    const rows = await db.select().from(gamesCacheTable).orderBy(desc(gamesCacheTable.updatedAt)).limit(60);
    const all = rows.map(mapRowToGameSummary);
    const target = category.label.toLowerCase();
    return category.steamTagId
      ? all.filter((g) => g.genres.some((genre) => genre.toLowerCase().includes(target)))
      : all;
  }

  async getGamesByCategoryOfflineFirst(
    category: GameCategory,
    signal?: AbortSignal,
  ): Promise<{ games: GameSummary[]; fromCache: boolean }> {
    try {
      const games = await this.catalogService.getGamesByCategory(category, signal);
      if (games.length > 0) {
        void this.upsertGamesBatch(games).catch(() => {});
        return { games, fromCache: false };
      }
    } catch (err: unknown) {
      if (signal?.aborted) throw err;
    }

    return { games: await this.getCachedGamesByCategory(category), fromCache: true };
  }

  async getRecentSearches(limit = 8): Promise<string[]> {
    const rows = await db.select().from(recentSearchesTable).orderBy(desc(recentSearchesTable.searchedAt)).limit(limit);
    return rows.map((r) => r.query);
  }

  async saveRecentSearch(query: string): Promise<void> {
    const normalized = query.trim();
    if (normalized.length < 2) return;
    await db
      .insert(recentSearchesTable)
      .values({ query: normalized, searchedAt: Date.now() })
      .onConflictDoUpdate({ target: recentSearchesTable.query, set: { searchedAt: Date.now() } });
  }

  clearRecentSearches = () => db.delete(recentSearchesTable).then(() => undefined);
}

export const gameRepository = new GameRepository();
