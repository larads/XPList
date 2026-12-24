import { integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const userProfileTable = sqliteTable('user_profile', {
  id: integer('id').primaryKey(),
  displayName: text('display_name').notNull().default('Jogador'),
  username: text('username').notNull().default('player1'),
  bio: text('bio').notNull().default('Colecionando mundos, histórias e zeramentos.'),
  location: text('location').notNull().default('Brasil'),
  avatarPreset: text('avatar_preset').notNull().default('cyber'),
  avatarUri: text('avatar_uri'),
  bannerGameId: integer('banner_game_id'),
  favoriteGenresJson: text('favorite_genres_json').notNull().default('["Ação","RPG","Indie"]'),
  onboardingCompleted: integer('onboarding_completed', { mode: 'boolean' })
    .notNull()
    .default(false),
  updatedAt: integer('updated_at').notNull(),
});

export const gamesCacheTable = sqliteTable('games_cache', {
  steamAppId: integer('steam_app_id').primaryKey(),
  name: text('name').notNull(),
  shortDescription: text('short_description').notNull().default(''),
  detailedDescription: text('detailed_description').notNull().default(''),
  posterUrl: text('poster_url').notNull(),
  headerImageUrl: text('header_image_url').notNull(),
  heroImageUrl: text('hero_image_url').notNull(),
  genresJson: text('genres_json').notNull().default('[]'),
  developersJson: text('developers_json').notNull().default('[]'),
  publishersJson: text('publishers_json').notNull().default('[]'),
  releaseDate: text('release_date'),
  metacriticScore: integer('metacritic_score'),
  recommendationsTotal: integer('recommendations_total'),
  priceFormatted: text('price_formatted'),
  discountPercent: integer('discount_percent').notNull().default(0),
  isFree: integer('is_free', { mode: 'boolean' }).notNull().default(false),
  platformsJson: text('platforms_json')
    .notNull()
    .default('{"windows":true,"mac":false,"linux":false}'),
  moviesJson: text('movies_json').notNull().default('[]'),
  screenshotsJson: text('screenshots_json').notNull().default('[]'),
  feedTagsJson: text('feed_tags_json').notNull().default('[]'),
  detailsFetchedAt: integer('details_fetched_at'),
  updatedAt: integer('updated_at').notNull(),
});

export const userGameLogsTable = sqliteTable(
  'user_game_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    steamAppId: integer('steam_app_id')
      .notNull()
      .references(() => gamesCacheTable.steamAppId, { onDelete: 'cascade' }),
    status: text('status').notNull().default('backlog'),
    rating: real('rating'),
    review: text('review'),
    hoursPlayed: real('hours_played'),
    platform: text('platform'),
    isFavorite: integer('is_favorite', { mode: 'boolean' }).notNull().default(false),
    isShowcased: integer('is_showcased', { mode: 'boolean' }).notNull().default(false),
    showcaseOrder: integer('showcase_order').notNull().default(0),
    finishedAt: text('finished_at'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [uniqueIndex('user_game_logs_steam_app_id_idx').on(table.steamAppId)],
);

export const customListsTable = sqliteTable('custom_lists', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  accentColor: text('accent_color').notNull().default('#6C5CE7'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const customListItemsTable = sqliteTable(
  'custom_list_items',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    listId: integer('list_id')
      .notNull()
      .references(() => customListsTable.id, { onDelete: 'cascade' }),
    steamAppId: integer('steam_app_id')
      .notNull()
      .references(() => gamesCacheTable.steamAppId, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    addedAt: integer('added_at').notNull(),
  },
  (table) => [uniqueIndex('custom_list_items_unique_idx').on(table.listId, table.steamAppId)],
);

export const recentSearchesTable = sqliteTable('recent_searches', {
  query: text('query').primaryKey(),
  searchedAt: integer('searched_at').notNull(),
});

export type UserProfileRow = typeof userProfileTable.$inferSelect;
export type GameCacheRow = typeof gamesCacheTable.$inferSelect;
export type UserGameLogRow = typeof userGameLogsTable.$inferSelect;
export type CustomListRow = typeof customListsTable.$inferSelect;
