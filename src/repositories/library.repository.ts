import { and, asc, desc, eq } from 'drizzle-orm';
import { MAX_SHOWCASE_GAMES, type GameStatusKey } from '@/config/constants';
import { db } from '@/database/client';
import {
  customListItemsTable,
  customListsTable,
  gamesCacheTable,
  userGameLogsTable,
  type UserGameLogRow,
} from '@/database/schema';
import type { GameSummary } from '@/models/game.model';
import type {
  CustomList,
  CustomListWithGames,
  GameLogWithGame,
  LogGameInput,
  UserGameLog,
} from '@/models/library.model';
import { gameRepository, mapRowToGameSummary } from './game.repository';

const mapLogRow = (row: UserGameLogRow): UserGameLog => ({
  ...row,
  status: row.status as GameStatusKey,
});

export class LibraryRepository {
  async getAllLogsWithGames(): Promise<GameLogWithGame[]> {
    const rows = await db
      .select({ log: userGameLogsTable, game: gamesCacheTable })
      .from(userGameLogsTable)
      .innerJoin(gamesCacheTable, eq(userGameLogsTable.steamAppId, gamesCacheTable.steamAppId))
      .orderBy(desc(userGameLogsTable.updatedAt));

    return rows.map(({ log, game }) => ({ ...mapLogRow(log), game: mapRowToGameSummary(game) }));
  }

  async getLogByAppId(steamAppId: number): Promise<UserGameLog | null> {
    const [row] = await db
      .select()
      .from(userGameLogsTable)
      .where(eq(userGameLogsTable.steamAppId, steamAppId))
      .limit(1);
    return row ? mapLogRow(row) : null;
  }

  private async resolveShowcaseOrder(
    wantShowcase: boolean,
    existing: UserGameLog | null,
    now: number,
  ): Promise<number> {
    if (!wantShowcase) return 0;
    if (existing?.isShowcased) return existing.showcaseOrder;

    const pinned = await db
      .select()
      .from(userGameLogsTable)
      .where(eq(userGameLogsTable.isShowcased, true))
      .orderBy(asc(userGameLogsTable.showcaseOrder));

    if (pinned.length >= MAX_SHOWCASE_GAMES) {
      await db
        .update(userGameLogsTable)
        .set({ isShowcased: false, showcaseOrder: 0, updatedAt: now })
        .where(eq(userGameLogsTable.id, pinned[0].id));
    }

    return Math.max(0, ...pinned.map((r) => r.showcaseOrder)) + 1;
  }

  async upsertLog(input: LogGameInput, gameSnapshot?: GameSummary): Promise<UserGameLog> {
    const now = Date.now();
    if (gameSnapshot) await gameRepository.upsertGameSummary(gameSnapshot);

    const existing = await this.getLogByAppId(input.steamAppId);
    const showcaseOrder = await this.resolveShowcaseOrder(input.isShowcased, existing, now);
    const finishedAt =
      input.finishedAt ??
      existing?.finishedAt ??
      (input.status === 'completed' ? new Date().toISOString().slice(0, 10) : null);

    const payload = {
      status: input.status,
      rating: input.rating,
      review: input.review?.trim() || null,
      hoursPlayed: input.hoursPlayed,
      platform: input.platform,
      isFavorite: input.isFavorite,
      isShowcased: input.isShowcased,
      showcaseOrder,
      finishedAt,
      updatedAt: now,
    };

    const [saved] = await db
      .insert(userGameLogsTable)
      .values({ steamAppId: input.steamAppId, ...payload, createdAt: now })
      .onConflictDoUpdate({ target: userGameLogsTable.steamAppId, set: payload })
      .returning();

    return mapLogRow(saved);
  }

  async toggleShowcase(steamAppId: number, gameSnapshot?: GameSummary): Promise<UserGameLog> {
    const existing = await this.getLogByAppId(steamAppId);
    const nextShowcase = !existing?.isShowcased;

    return this.upsertLog(
      {
        steamAppId,
        status: existing?.status ?? 'completed',
        rating: existing?.rating ?? 5,
        review: existing?.review ?? null,
        hoursPlayed: existing?.hoursPlayed ?? null,
        platform: existing?.platform ?? 'PC',
        isFavorite: nextShowcase || Boolean(existing?.isFavorite),
        isShowcased: nextShowcase,
        finishedAt: existing?.finishedAt,
      },
      gameSnapshot,
    );
  }

  async removeLog(steamAppId: number): Promise<void> {
    await db.delete(userGameLogsTable).where(eq(userGameLogsTable.steamAppId, steamAppId));
  }

  async getAllCustomListsWithGames(): Promise<CustomListWithGames[]> {
    const lists = await db.select().from(customListsTable).orderBy(desc(customListsTable.updatedAt));
    return Promise.all(
      lists.map(async (list) => {
        const items = await db
          .select({ game: gamesCacheTable })
          .from(customListItemsTable)
          .innerJoin(gamesCacheTable, eq(customListItemsTable.steamAppId, gamesCacheTable.steamAppId))
          .where(eq(customListItemsTable.listId, list.id))
          .orderBy(asc(customListItemsTable.position), desc(customListItemsTable.addedAt));
        return { ...list, games: items.map((i) => mapRowToGameSummary(i.game)) };
      }),
    );
  }

  async createCustomList(
    name: string,
    description: string | null,
    accentColor = '#6C5CE7',
  ): Promise<CustomList> {
    const now = Date.now();
    const [inserted] = await db
      .insert(customListsTable)
      .values({ name: name.trim(), description: description?.trim() || null, accentColor, createdAt: now, updatedAt: now })
      .returning();
    return inserted;
  }

  async deleteCustomList(listId: number): Promise<void> {
    await db.delete(customListsTable).where(eq(customListsTable.id, listId));
  }

  async toggleGameInCustomList(
    listId: number,
    steamAppId: number,
    gameSnapshot?: GameSummary,
  ): Promise<boolean> {
    if (gameSnapshot) await gameRepository.upsertGameSummary(gameSnapshot);

    const [existing] = await db
      .select()
      .from(customListItemsTable)
      .where(and(eq(customListItemsTable.listId, listId), eq(customListItemsTable.steamAppId, steamAppId)))
      .limit(1);

    const now = Date.now();
    await (existing
      ? db.delete(customListItemsTable).where(eq(customListItemsTable.id, existing.id))
      : db.insert(customListItemsTable).values({ listId, steamAppId, position: 0, addedAt: now }));

    await db.update(customListsTable).set({ updatedAt: now }).where(eq(customListsTable.id, listId));
    return !existing;
  }
}

export const libraryRepository = new LibraryRepository();
