import type { GameStatusKey } from '@/config/constants';
import type { GameSummary } from './game.model';

export interface UserGameLog {
  id: number;
  steamAppId: number;
  status: GameStatusKey;
  rating: number | null; // 0.5 to 5.0 in 0.5 increments
  review: string | null;
  hoursPlayed: number | null;
  platform: string | null;
  isFavorite: boolean;
  isShowcased: boolean;
  showcaseOrder: number;
  finishedAt: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface GameLogWithGame extends UserGameLog {
  game: GameSummary;
}

export interface LogGameInput {
  steamAppId: number;
  status: GameStatusKey;
  rating: number | null;
  review: string | null;
  hoursPlayed: number | null;
  platform: string | null;
  isFavorite: boolean;
  isShowcased: boolean;
  finishedAt?: string | null;
}

export interface CustomList {
  id: number;
  name: string;
  description: string | null;
  accentColor: string;
  createdAt: number;
  updatedAt: number;
}

export interface CustomListWithGames extends CustomList {
  games: GameSummary[];
}
