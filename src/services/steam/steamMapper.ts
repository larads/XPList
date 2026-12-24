import type { FeedTag, GameDetail, GameMovie, GameSummary } from '@/models/game.model';
import type {
  SteamAppDetailsDataDto,
  SteamFeaturedItemDto,
  SteamMovieDto,
  SteamSearchItemDto,
  SteamStoreQueryItemDto,
} from '@/models/steam.dto';
import {
  formatSteamPriceCents,
  getSteamHeaderUrl,
  getSteamHeroUrl,
  getSteamPosterUrl,
} from '@/utils/formatters';
import { sanitizeSteamHtml } from '@/utils/html';

const https = (url?: string | null): string => url?.replace(/^http:\/\//i, 'https://') ?? '';

export function mapMovieDtoToDomain(dto: SteamMovieDto): GameMovie | null {
  const candidates: { url: string; format: GameMovie['format'] }[] = [
    { url: https(dto.hls_h264), format: 'hls' },
    { url: https(dto.mp4?.max ?? dto.mp4?.['480']), format: 'mp4' },
    { url: https(dto.webm?.max ?? dto.webm?.['480']), format: 'webm' },
  ];
  const match = candidates.find((c) => Boolean(c.url));
  return match
    ? {
        id: dto.id,
        name: dto.name,
        thumbnail: https(dto.thumbnail),
        streamUrl: match.url,
        format: match.format,
        highlight: Boolean(dto.highlight),
      }
    : null;
}

export function mapFeaturedItemToSummary(dto: SteamFeaturedItemDto, feedTag: FeedTag): GameSummary {
  const isFree = dto.final_price === 0 && (dto.original_price == null || dto.original_price === 0);
  return {
    steamAppId: dto.id,
    name: dto.name.trim(),
    shortDescription: dto.headline ?? '',
    posterUrl: getSteamPosterUrl(dto.id),
    headerImageUrl: https(dto.large_capsule_image) || https(dto.header_image) || getSteamHeaderUrl(dto.id),
    heroImageUrl: getSteamHeroUrl(dto.id),
    genres: [],
    metacriticScore: null,
    recommendationsTotal: null,
    priceFormatted: isFree ? 'Gratuito' : formatSteamPriceCents(dto.final_price, dto.currency ?? 'BRL'),
    discountPercent: dto.discount_percent ?? 0,
    isFree,
    releaseDate: null,
    platforms: {
      windows: Boolean(dto.windows_available),
      mac: Boolean(dto.mac_available),
      linux: Boolean(dto.linux_available),
    },
    feedTags: [feedTag],
  };
}

export function dedupeAndFilterFeaturedItems(
  items: SteamFeaturedItemDto[] | undefined,
  feedTag: FeedTag,
): GameSummary[] {
  const unique = new Map<number, GameSummary>();
  for (const item of items ?? []) {
    if (item.type === 0 && item.id && !unique.has(item.id)) {
      unique.set(item.id, mapFeaturedItemToSummary(item, feedTag));
    }
  }
  return [...unique.values()];
}

export function mapSearchItemToSummary(dto: SteamSearchItemDto): GameSummary {
  const meta = Number.parseInt(dto.metascore ?? '', 10);
  const finalCents = dto.price?.final ?? null;
  const initialCents = dto.price?.initial ?? null;
  const discountPercent =
    initialCents && finalCents != null && initialCents > finalCents
      ? Math.round(((initialCents - finalCents) / initialCents) * 100)
      : 0;

  return {
    steamAppId: dto.id,
    name: dto.name.trim(),
    shortDescription: '',
    posterUrl: getSteamPosterUrl(dto.id),
    headerImageUrl: getSteamHeaderUrl(dto.id),
    heroImageUrl: getSteamHeroUrl(dto.id),
    genres: [],
    metacriticScore: Number.isFinite(meta) ? meta : null,
    recommendationsTotal: null,
    priceFormatted: finalCents == null ? null : formatSteamPriceCents(finalCents, dto.price?.currency ?? 'BRL'),
    discountPercent,
    isFree: finalCents === 0,
    releaseDate: null,
    platforms: {
      windows: Boolean(dto.platforms?.windows),
      mac: Boolean(dto.platforms?.mac),
      linux: Boolean(dto.platforms?.linux),
    },
    feedTags: [],
  };
}

export function mapStoreQueryItemToSummary(
  dto: SteamStoreQueryItemDto,
  categoryLabel?: string,
): GameSummary | null {
  if (!dto.appid || !dto.name) return null;

  const base = dto.assets?.asset_url_format
    ? `https://shared.akamai.steamstatic.com/store_item_assets/${dto.assets.asset_url_format}`
    : null;
  const asset = (file: string | undefined, fallback: string) =>
    base && file ? https(base.replace('${FILENAME}', file)) : fallback;

  return {
    steamAppId: dto.appid,
    name: dto.name.trim(),
    shortDescription: sanitizeSteamHtml(dto.basic_info?.short_description ?? dto.short_description),
    posterUrl: asset(dto.assets?.library_capsule_2x ?? dto.assets?.library_capsule, getSteamPosterUrl(dto.appid)),
    headerImageUrl: asset(dto.assets?.header_2x ?? dto.assets?.header ?? dto.assets?.main_capsule, getSteamHeaderUrl(dto.appid)),
    heroImageUrl: asset(dto.assets?.library_hero_2x ?? dto.assets?.library_hero, getSteamHeroUrl(dto.appid)),
    genres: categoryLabel ? [categoryLabel] : [],
    metacriticScore: null,
    recommendationsTotal: null,
    priceFormatted: dto.is_free ? 'Gratuito' : dto.best_purchase_option?.formatted_final_price ?? null,
    discountPercent: dto.best_purchase_option?.discount_pct ?? 0,
    isFree: Boolean(dto.is_free),
    releaseDate: dto.release?.steam_release_date
      ? new Date(dto.release.steam_release_date * 1000).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : null,
    platforms: { windows: true, mac: false, linux: false },
    feedTags: ['category'],
  };
}

export function mapAppDetailsToDomain(dto: SteamAppDetailsDataDto): GameDetail {
  const shortDesc = sanitizeSteamHtml(dto.short_description);
  return {
    steamAppId: dto.steam_appid,
    name: dto.name.trim(),
    shortDescription: shortDesc,
    detailedDescription: sanitizeSteamHtml(dto.about_the_game || dto.detailed_description) || shortDesc,
    posterUrl: getSteamPosterUrl(dto.steam_appid),
    headerImageUrl: https(dto.header_image) || getSteamHeaderUrl(dto.steam_appid),
    heroImageUrl: https(dto.background_raw) || getSteamHeroUrl(dto.steam_appid) || https(dto.header_image),
    genres: (dto.genres ?? []).map((g) => g.description),
    developers: dto.developers ?? [],
    publishers: dto.publishers ?? [],
    releaseDate: dto.release_date?.date ?? null,
    metacriticScore: dto.metacritic?.score ?? null,
    recommendationsTotal: dto.recommendations?.total ?? null,
    priceFormatted: dto.is_free
      ? 'Gratuito'
      : dto.price_overview?.final_formatted ??
        formatSteamPriceCents(dto.price_overview?.final, dto.price_overview?.currency ?? 'BRL'),
    discountPercent: dto.price_overview?.discount_percent ?? 0,
    isFree: Boolean(dto.is_free),
    platforms: {
      windows: Boolean(dto.platforms?.windows),
      mac: Boolean(dto.platforms?.mac),
      linux: Boolean(dto.platforms?.linux),
    },
    movies: (dto.movies ?? []).map(mapMovieDtoToDomain).filter((m): m is GameMovie => m !== null),
    screenshots: (dto.screenshots ?? []).map((s) => ({
      id: s.id,
      thumbnailUrl: https(s.path_thumbnail),
      fullUrl: https(s.path_full),
    })),
    feedTags: [],
    detailsFetchedAt: Date.now(),
  };
}
