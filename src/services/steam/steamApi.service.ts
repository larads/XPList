import { STEAM_CONFIG, type GameCategory } from '@/config/constants';
import type { GameDetail, GameSummary, HomeFeeds } from '@/models/game.model';
import type {
  SteamAppDetailsResponseDto,
  SteamFeaturedCategoriesResponseDto,
  SteamStoreQueryResponseDto,
  SteamStoreSearchResponseDto,
} from '@/models/steam.dto';
import { httpClient, type HttpClient } from '@/services/http/httpClient';
import type { IGameCatalogService } from './gameCatalog.interface';
import {
  dedupeAndFilterFeaturedItems,
  mapAppDetailsToDomain,
  mapSearchItemToSummary,
  mapStoreQueryItemToSummary,
} from './steamMapper';

const LOCALE_QS = `l=${STEAM_CONFIG.LANGUAGE}&cc=${STEAM_CONFIG.COUNTRY_CODE}`;

export class SteamApiService implements IGameCatalogService {
  constructor(private readonly client: HttpClient = httpClient) {}

  async getFeaturedFeeds(signal?: AbortSignal): Promise<Omit<HomeFeeds, 'fromCache'>> {
    const url = `${STEAM_CONFIG.STORE_BASE_URL}/api/featuredcategories?${LOCALE_QS}`;
    const data = await this.client.getJson<SteamFeaturedCategoriesResponseDto>(url, { signal });

    const trending = dedupeAndFilterFeaturedItems(data.top_sellers?.items, 'trending');
    const specials = dedupeAndFilterFeaturedItems(data.specials?.items, 'specials');
    const newReleases = dedupeAndFilterFeaturedItems(data.new_releases?.items, 'new_releases');

    const spotlightMap = new Map<number, GameSummary>();
    for (const item of [...trending.slice(0, 4), ...specials.slice(0, 4)]) {
      spotlightMap.set(item.steamAppId, {
        ...item,
        feedTags: [...new Set([...item.feedTags, 'spotlight'])] as GameSummary['feedTags'],
      });
    }

    return { spotlight: [...spotlightMap.values()].slice(0, 5), trending, specials, newReleases };
  }

  async searchGames(query: string, signal?: AbortSignal): Promise<GameSummary[]> {
    const term = query.trim();
    if (!term) return [];

    const url = `${STEAM_CONFIG.STORE_BASE_URL}/api/storesearch/?term=${encodeURIComponent(term)}&${LOCALE_QS}`;
    const data = await this.client.getJson<SteamStoreSearchResponseDto>(url, {
      signal,
      timeoutMs: 6500,
      retries: 0,
    });

    const unique = new Map<number, GameSummary>();
    for (const item of data.items ?? []) {
      if (item.type === 'app' && !unique.has(item.id)) {
        unique.set(item.id, mapSearchItemToSummary(item));
      }
    }
    return [...unique.values()];
  }

  async getGamesByCategory(category: GameCategory, signal?: AbortSignal): Promise<GameSummary[]> {
    if (!category.steamTagId) return (await this.getFeaturedFeeds(signal)).trending;

    const inputJson = encodeURIComponent(
      JSON.stringify({
        query: {
          filters: { type_filters: { include_games: true }, tagids_must_match: [{ tagids: [category.steamTagId] }] },
          start: 0,
          count: 14,
          sort: 10,
        },
        context: { language: STEAM_CONFIG.LANGUAGE, country_code: STEAM_CONFIG.COUNTRY_CODE, steam_realm: 1 },
        data_request: { include_assets: true, include_basic_info: true },
      }),
    );

    try {
      const url = `${STEAM_CONFIG.WEB_API_BASE_URL}/IStoreQueryService/Query/v1/?input_json=${inputJson}`;
      const data = await this.client.getJson<SteamStoreQueryResponseDto>(url, {
        signal,
        timeoutMs: 5500,
        retries: 0,
      });
      const items = (data.response?.store_items ?? [])
        .map((item) => mapStoreQueryItemToSummary(item, category.label))
        .filter((g): g is GameSummary => g !== null);

      if (items.length > 0) return items;
    } catch (err: unknown) {
      if (signal?.aborted) throw err;
    }

    return category.searchFallbackTerm ? this.searchGames(category.searchFallbackTerm, signal) : [];
  }

  async getGameDetails(appId: number, signal?: AbortSignal): Promise<GameDetail | null> {
    const url = `${STEAM_CONFIG.STORE_BASE_URL}/api/appdetails?appids=${appId}&${LOCALE_QS}`;
    const entry = (await this.client.getJson<SteamAppDetailsResponseDto>(url, { signal }))[String(appId)];
    return entry?.success && entry.data ? mapAppDetailsToDomain(entry.data) : null;
  }
}

export const steamApiService = new SteamApiService();
