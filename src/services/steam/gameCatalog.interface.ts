import type { GameCategory } from '@/config/constants';
import type { GameDetail, GameSummary, HomeFeeds } from '@/models/game.model';

/**
 * Contract for external game catalog providers (Dependency Inversion Principle).
 * Currently implemented by SteamApiService; extensible to IGDB/RAWG in the future.
 */
export interface IGameCatalogService {
  getFeaturedFeeds(signal?: AbortSignal): Promise<Omit<HomeFeeds, 'fromCache'>>;
  searchGames(query: string, signal?: AbortSignal): Promise<GameSummary[]>;
  getGamesByCategory(category: GameCategory, signal?: AbortSignal): Promise<GameSummary[]>;
  getGameDetails(appId: number, signal?: AbortSignal): Promise<GameDetail | null>;
}
