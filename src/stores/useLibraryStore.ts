import { create } from 'zustand';
import type { GameSummary } from '@/models/game.model';
import type {
  CustomListWithGames,
  GameLogWithGame,
  LogGameInput,
} from '@/models/library.model';
import { libraryRepository } from '@/repositories/library.repository';
import { useProfileStore } from './useProfileStore';

interface LibraryState {
  logs: GameLogWithGame[];
  logsByAppId: Record<number, GameLogWithGame>;
  customLists: CustomListWithGames[];
  isHydrated: boolean;
  isMutating: boolean;

  hydrateLibrary: () => Promise<void>;
  saveGameLog: (input: LogGameInput, gameSnapshot?: GameSummary) => Promise<void>;
  toggleShowcase: (steamAppId: number, gameSnapshot?: GameSummary) => Promise<void>;
  deleteGameLog: (steamAppId: number) => Promise<void>;
  createCustomList: (name: string, description: string | null, accentColor: string) => Promise<void>;
  deleteCustomList: (listId: number) => Promise<void>;
  toggleGameInCustomList: (
    listId: number,
    steamAppId: number,
    gameSnapshot?: GameSummary,
  ) => Promise<boolean>;
}

function indexByAppId(logs: GameLogWithGame[]): Record<number, GameLogWithGame> {
  const map: Record<number, GameLogWithGame> = {};
  for (const log of logs) {
    map[log.steamAppId] = log;
  }
  return map;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  logs: [],
  logsByAppId: {},
  customLists: [],
  isHydrated: false,
  isMutating: false,

  hydrateLibrary: async () => {
    const [logs, customLists] = await Promise.all([
      libraryRepository.getAllLogsWithGames(),
      libraryRepository.getAllCustomListsWithGames(),
    ]);
    set({
      logs,
      logsByAppId: indexByAppId(logs),
      customLists,
      isHydrated: true,
    });
  },

  saveGameLog: async (input, gameSnapshot) => {
    set({ isMutating: true });
    try {
      await libraryRepository.upsertLog(input, gameSnapshot);
      await Promise.all([
        get().hydrateLibrary(),
        useProfileStore.getState().refreshStats(),
      ]);
    } finally {
      set({ isMutating: false });
    }
  },

  toggleShowcase: async (steamAppId, gameSnapshot) => {
    set({ isMutating: true });
    try {
      await libraryRepository.toggleShowcase(steamAppId, gameSnapshot);
      await Promise.all([
        get().hydrateLibrary(),
        useProfileStore.getState().refreshStats(),
      ]);
    } finally {
      set({ isMutating: false });
    }
  },

  deleteGameLog: async (steamAppId) => {
    set({ isMutating: true });
    try {
      await libraryRepository.removeLog(steamAppId);
      await Promise.all([
        get().hydrateLibrary(),
        useProfileStore.getState().refreshStats(),
      ]);
    } finally {
      set({ isMutating: false });
    }
  },

  createCustomList: async (name, description, accentColor) => {
    set({ isMutating: true });
    try {
      await libraryRepository.createCustomList(name, description, accentColor);
      const customLists = await libraryRepository.getAllCustomListsWithGames();
      set({ customLists });
    } finally {
      set({ isMutating: false });
    }
  },

  deleteCustomList: async (listId) => {
    set({ isMutating: true });
    try {
      await libraryRepository.deleteCustomList(listId);
      const customLists = await libraryRepository.getAllCustomListsWithGames();
      set({ customLists });
    } finally {
      set({ isMutating: false });
    }
  },

  toggleGameInCustomList: async (listId, steamAppId, gameSnapshot) => {
    const added = await libraryRepository.toggleGameInCustomList(
      listId,
      steamAppId,
      gameSnapshot,
    );
    const customLists = await libraryRepository.getAllCustomListsWithGames();
    set({ customLists });
    return added;
  },
}));
