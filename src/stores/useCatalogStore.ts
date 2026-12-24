import { create } from 'zustand';
import { GAME_CATEGORIES } from '@/config/constants';
import type { GameSummary, HomeFeeds } from '@/models/game.model';
import { gameRepository } from '@/repositories/game.repository';

interface CatalogState {
  feeds: HomeFeeds | null;
  activeCategoryId: string;
  categoryGames: Record<string, GameSummary[]>;
  searchCache: Record<string, GameSummary[]>;
  recentSearches: string[];
  isOnline: boolean;
  isLoadingFeeds: boolean;
  isRefreshingFeeds: boolean;
  isLoadingCategory: boolean;
  error: string | null;

  setOnline: (online: boolean) => void;
  loadHomeFeeds: (options?: { forceRefresh?: boolean }) => Promise<void>;
  selectCategory: (categoryId: string) => Promise<void>;
  cacheCategoryGames: (categoryId: string, games: GameSummary[]) => void;
  cacheSearchResults: (query: string, games: GameSummary[]) => void;
  recordRecentSearch: (query: string) => void;
  loadRecentSearches: () => Promise<void>;
  clearRecentSearches: () => Promise<void>;
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  feeds: null,
  activeCategoryId: 'all',
  categoryGames: {},
  searchCache: {},
  recentSearches: [],
  isOnline: true,
  isLoadingFeeds: false,
  isRefreshingFeeds: false,
  isLoadingCategory: false,
  error: null,

  setOnline: (isOnline) => set({ isOnline }),

  loadHomeFeeds: async ({ forceRefresh = false } = {}) => {
    const hasFeeds = Boolean(get().feeds);
    set({ isLoadingFeeds: !hasFeeds, isRefreshingFeeds: hasFeeds && forceRefresh, error: null });

    if (!hasFeeds) {
      const cached = await gameRepository.getCachedHomeFeeds();
      const hasCached = cached.trending.length > 0 || cached.spotlight.length > 0;
      if (hasCached) set({ feeds: cached, isLoadingFeeds: false });
    }

    try {
      const feeds = await gameRepository.syncHomeFeeds();
      set({ feeds, isLoadingFeeds: false, isRefreshingFeeds: false, error: null });
    } catch (err: unknown) {
      set({
        isLoadingFeeds: false,
        isRefreshingFeeds: false,
        error: err instanceof Error ? err.message : 'Erro ao carregar catálogo da Steam.',
      });
    }
  },

  selectCategory: async (categoryId) => {
    set({ activeCategoryId: categoryId });
    const category = categoryId === 'all' ? null : GAME_CATEGORIES.find((c) => c.id === categoryId);
    if (!category) return;

    const hasMem = (get().categoryGames[categoryId]?.length ?? 0) > 0;
    if (!hasMem) {
      const local = await gameRepository.getCachedGamesByCategory(category);
      set((s) => ({
        categoryGames: local.length ? { ...s.categoryGames, [categoryId]: local } : s.categoryGames,
        isLoadingCategory: local.length === 0,
      }));
    }

    const { games } = await gameRepository.getGamesByCategoryOfflineFirst(category).catch(() => ({ games: [] }));
    set((s) => ({
      categoryGames: games.length ? { ...s.categoryGames, [categoryId]: games } : s.categoryGames,
      isLoadingCategory: false,
    }));
  },

  cacheCategoryGames: (id, games) =>
    set((s) => ({ categoryGames: { ...s.categoryGames, [id]: games } })),

  cacheSearchResults: (query, games) =>
    set((s) => ({ searchCache: { ...s.searchCache, [query.trim().toLowerCase()]: games } })),

  recordRecentSearch: (query) => {
    const clean = query.trim();
    if (clean.length < 2) return;
    set((s) => ({ recentSearches: [clean, ...s.recentSearches.filter((t) => t !== clean)].slice(0, 8) }));
  },

  loadRecentSearches: async () => set({ recentSearches: await gameRepository.getRecentSearches() }),

  clearRecentSearches: async () => {
    set({ recentSearches: [] });
    await gameRepository.clearRecentSearches();
  },
}));
