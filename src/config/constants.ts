export const STEAM_CONFIG = {
  STORE_BASE_URL: 'https://store.steampowered.com',
  WEB_API_BASE_URL: 'https://api.steampowered.com',
  CDN_BASE_URL: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps',
  LANGUAGE: 'portuguese',
  COUNTRY_CODE: 'BR',
  REQUEST_TIMEOUT_MS: 12_000,
  DETAILS_CACHE_TTL_MS: 1000 * 60 * 60 * 24 * 3, // 3 days offline-first freshness
  FEED_CACHE_TTL_MS: 1000 * 60 * 30, // 30 minutes
} as const;

export const COLORS = {
  canvas: '#090B16',
  canvasDeep: '#060710',
  canvasIndigo: '#111428',
  surface: '#161A33',
  surfaceElevated: '#1E2342',
  surfaceGlass: 'rgba(255, 255, 255, 0.06)',
  surfaceBorder: 'rgba(255, 255, 255, 0.10)',
  accent: '#6C5CE7',
  accentBright: '#8174FF',
  accentCyan: '#38BDF8',
  accentGold: '#F5B731',
  accentPink: '#EC4899',
  accentEmerald: '#22C55E',
  accentRose: '#F43F5E',
  inkPrimary: '#F8FAFC',
  inkSecondary: '#A5B0D6',
  inkMuted: '#6B7499',
} as const;

export interface GameCategory {
  id: string;
  label: string;
  steamTagId: number | null;
  searchFallbackTerm: string;
  accentColor: string;
}

export const GAME_CATEGORIES: readonly GameCategory[] = [
  { id: 'all', label: 'Todos', steamTagId: null, searchFallbackTerm: '', accentColor: '#6C5CE7' },
  { id: 'action', label: 'Ação', steamTagId: 19, searchFallbackTerm: 'Action', accentColor: '#7C6CFF' },
  { id: 'rpg', label: 'RPG', steamTagId: 122, searchFallbackTerm: 'RPG', accentColor: '#EC4899' },
  { id: 'shooter', label: 'Shooter', steamTagId: 1774, searchFallbackTerm: 'Shooter', accentColor: '#38BDF8' },
  { id: 'adventure', label: 'Aventura', steamTagId: 21, searchFallbackTerm: 'Adventure', accentColor: '#22C55E' },
  { id: 'indie', label: 'Indie', steamTagId: 492, searchFallbackTerm: 'Indie', accentColor: '#F5B731' },
  { id: 'horror', label: 'Terror', steamTagId: 1667, searchFallbackTerm: 'Horror', accentColor: '#F43F5E' },
  { id: 'strategy', label: 'Estratégia', steamTagId: 9, searchFallbackTerm: 'Strategy', accentColor: '#A855F7' },
] as const;

export type GameStatusKey = 'playing' | 'completed' | 'backlog' | 'paused' | 'dropped';

export interface GameStatusMeta {
  key: GameStatusKey;
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
}

export const GAME_STATUS_META: Record<GameStatusKey, GameStatusMeta> = {
  playing: {
    key: 'playing',
    label: 'Jogando',
    shortLabel: 'Jogando',
    color: '#38BDF8',
    bgColor: 'rgba(56, 189, 248, 0.16)',
  },
  completed: {
    key: 'completed',
    label: 'Zerado',
    shortLabel: 'Zerado',
    color: '#22C55E',
    bgColor: 'rgba(34, 197, 94, 0.16)',
  },
  backlog: {
    key: 'backlog',
    label: 'Quero Jogar',
    shortLabel: 'Na Lista',
    color: '#F5B731',
    bgColor: 'rgba(245, 183, 49, 0.16)',
  },
  paused: {
    key: 'paused',
    label: 'Pausado',
    shortLabel: 'Pausado',
    color: '#A855F7',
    bgColor: 'rgba(168, 85, 247, 0.16)',
  },
  dropped: {
    key: 'dropped',
    label: 'Dropado',
    shortLabel: 'Dropado',
    color: '#F43F5E',
    bgColor: 'rgba(244, 63, 94, 0.16)',
  },
};

export const GAME_STATUS_ORDER: readonly GameStatusKey[] = [
  'playing',
  'completed',
  'backlog',
  'paused',
  'dropped',
] as const;

export const GAME_PLATFORMS = [
  'PC',
  'Steam Deck',
  'PS5',
  'Xbox Series',
  'Nintendo Switch',
  'Mobile',
] as const;

export const BADGE_COLORS = [
  '#A855F7',
  '#5E6BFF',
  '#F5B731',
  '#EC4899',
  '#38BDF8',
  '#22C55E',
] as const;

export const AVATAR_PRESETS = [
  { id: 'cyber', label: 'Cyber', emoji: '👾', bg: '#6C5CE7' },
  { id: 'knight', label: 'Knight', emoji: '⚔️', bg: '#EC4899' },
  { id: 'astro', label: 'Astro', emoji: '🚀', bg: '#38BDF8' },
  { id: 'fox', label: 'Fox', emoji: '🦊', bg: '#F59E0B' },
  { id: 'dragon', label: 'Dragon', emoji: '🐉', bg: '#10B981' },
  { id: 'ghost', label: 'Ghost', emoji: '👻', bg: '#8B5CF6' },
] as const;

export const MAX_SHOWCASE_GAMES = 6;
