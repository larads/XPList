/**
 * Raw DTO shapes returned by public Steam Storefront & Store Query APIs.
 */

export interface SteamFeaturedItemDto {
  id: number;
  type: number; // 0 = app/game, 1 = subscription/package
  name: string;
  discounted?: boolean;
  discount_percent?: number;
  original_price?: number | null;
  final_price?: number | null;
  currency?: string;
  large_capsule_image?: string;
  small_capsule_image?: string;
  header_image?: string;
  windows_available?: boolean;
  mac_available?: boolean;
  linux_available?: boolean;
  controller_support?: string;
  headline?: string;
}

export interface SteamFeaturedCategoryBlockDto {
  id: string;
  name: string;
  items?: SteamFeaturedItemDto[];
}

export interface SteamFeaturedCategoriesResponseDto {
  specials?: SteamFeaturedCategoryBlockDto;
  coming_soon?: SteamFeaturedCategoryBlockDto;
  top_sellers?: SteamFeaturedCategoryBlockDto;
  new_releases?: SteamFeaturedCategoryBlockDto;
}

export interface SteamFeaturedResponseDto {
  large_capsules?: SteamFeaturedItemDto[];
  featured_win?: SteamFeaturedItemDto[];
  featured_mac?: SteamFeaturedItemDto[];
  featured_linux?: SteamFeaturedItemDto[];
}

export interface SteamSearchItemDto {
  type: string;
  name: string;
  id: number;
  price?: {
    currency: string;
    initial: number;
    final: number;
  };
  tiny_image?: string;
  metascore?: string;
  platforms?: {
    windows?: boolean;
    mac?: boolean;
    linux?: boolean;
  };
  controller_support?: string;
}

export interface SteamStoreSearchResponseDto {
  total: number;
  items: SteamSearchItemDto[];
}

export interface SteamMovieDto {
  id: number;
  name: string;
  thumbnail: string;
  hls_h264?: string;
  dash_h264?: string;
  dash_av1?: string;
  mp4?: {
    '480'?: string;
    max?: string;
  };
  webm?: {
    '480'?: string;
    max?: string;
  };
  highlight?: boolean;
}

export interface SteamScreenshotDto {
  id: number;
  path_thumbnail: string;
  path_full: string;
}

export interface SteamAppDetailsDataDto {
  type: string;
  name: string;
  steam_appid: number;
  is_free?: boolean;
  detailed_description?: string;
  about_the_game?: string;
  short_description?: string;
  header_image?: string;
  capsule_image?: string;
  background?: string;
  background_raw?: string;
  developers?: string[];
  publishers?: string[];
  price_overview?: {
    currency: string;
    initial: number;
    final: number;
    discount_percent: number;
    initial_formatted?: string;
    final_formatted?: string;
  };
  platforms?: {
    windows?: boolean;
    mac?: boolean;
    linux?: boolean;
  };
  metacritic?: {
    score: number;
    url?: string;
  };
  genres?: {
    id: string;
    description: string;
  }[];
  screenshots?: SteamScreenshotDto[];
  movies?: SteamMovieDto[];
  recommendations?: {
    total: number;
  };
  release_date?: {
    coming_soon: boolean;
    date: string;
  };
}

export type SteamAppDetailsResponseDto = Record<
  string,
  {
    success: boolean;
    data?: SteamAppDetailsDataDto;
  }
>;

export interface SteamStoreQueryItemDto {
  appid: number;
  name?: string;
  short_description?: string;
  basic_info?: {
    short_description?: string;
  };
  release?: {
    steam_release_date?: number;
  };
  best_purchase_option?: {
    formatted_final_price?: string;
    discount_pct?: number;
  };
  is_free?: boolean;
  assets?: {
    asset_url_format?: string;
    header?: string;
    header_2x?: string;
    library_capsule_2x?: string;
    library_capsule?: string;
    library_hero_2x?: string;
    library_hero?: string;
    main_capsule?: string;
  };
}

export interface SteamStoreQueryResponseDto {
  response?: {
    metadata?: {
      total_matching_records?: number;
    };
    ids?: { appid: number }[];
    store_items?: SteamStoreQueryItemDto[];
  };
}
