export interface GamePlatforms {
  windows: boolean;
  mac: boolean;
  linux: boolean;
}

export interface GameMovie {
  id: number;
  name: string;
  thumbnail: string;
  streamUrl: string;
  format: 'hls' | 'mp4' | 'webm';
  highlight: boolean;
}

export interface GameScreenshot {
  id: number;
  thumbnailUrl: string;
  fullUrl: string;
}

export type FeedTag = 'spotlight' | 'trending' | 'specials' | 'new_releases' | 'category';

export interface GameSummary {
  steamAppId: number;
  name: string;
  shortDescription: string;
  posterUrl: string;
  headerImageUrl: string;
  heroImageUrl: string;
  genres: string[];
  metacriticScore: number | null;
  recommendationsTotal: number | null;
  priceFormatted: string | null;
  discountPercent: number;
  isFree: boolean;
  releaseDate: string | null;
  platforms: GamePlatforms;
  feedTags: FeedTag[];
}

export interface GameDetail extends GameSummary {
  detailedDescription: string;
  developers: string[];
  publishers: string[];
  movies: GameMovie[];
  screenshots: GameScreenshot[];
  detailsFetchedAt: number | null;
}

export interface HomeFeeds {
  spotlight: GameSummary[];
  trending: GameSummary[];
  specials: GameSummary[];
  newReleases: GameSummary[];
  fromCache: boolean;
}
