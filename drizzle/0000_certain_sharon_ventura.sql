CREATE TABLE `custom_list_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`list_id` integer NOT NULL,
	`steam_app_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`added_at` integer NOT NULL,
	FOREIGN KEY (`list_id`) REFERENCES `custom_lists`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`steam_app_id`) REFERENCES `games_cache`(`steam_app_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `custom_list_items_unique_idx` ON `custom_list_items` (`list_id`,`steam_app_id`);--> statement-breakpoint
CREATE TABLE `custom_lists` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`accent_color` text DEFAULT '#6C5CE7' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `games_cache` (
	`steam_app_id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`short_description` text DEFAULT '' NOT NULL,
	`detailed_description` text DEFAULT '' NOT NULL,
	`poster_url` text NOT NULL,
	`header_image_url` text NOT NULL,
	`hero_image_url` text NOT NULL,
	`genres_json` text DEFAULT '[]' NOT NULL,
	`developers_json` text DEFAULT '[]' NOT NULL,
	`publishers_json` text DEFAULT '[]' NOT NULL,
	`release_date` text,
	`metacritic_score` integer,
	`recommendations_total` integer,
	`price_formatted` text,
	`discount_percent` integer DEFAULT 0 NOT NULL,
	`is_free` integer DEFAULT false NOT NULL,
	`platforms_json` text DEFAULT '{"windows":true,"mac":false,"linux":false}' NOT NULL,
	`movies_json` text DEFAULT '[]' NOT NULL,
	`screenshots_json` text DEFAULT '[]' NOT NULL,
	`feed_tags_json` text DEFAULT '[]' NOT NULL,
	`details_fetched_at` integer,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `recent_searches` (
	`query` text PRIMARY KEY NOT NULL,
	`searched_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_game_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`steam_app_id` integer NOT NULL,
	`status` text DEFAULT 'backlog' NOT NULL,
	`rating` real,
	`review` text,
	`hours_played` real,
	`platform` text,
	`is_favorite` integer DEFAULT false NOT NULL,
	`is_showcased` integer DEFAULT false NOT NULL,
	`showcase_order` integer DEFAULT 0 NOT NULL,
	`finished_at` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`steam_app_id`) REFERENCES `games_cache`(`steam_app_id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_game_logs_steam_app_id_idx` ON `user_game_logs` (`steam_app_id`);--> statement-breakpoint
CREATE TABLE `user_profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`display_name` text DEFAULT 'Jogador' NOT NULL,
	`username` text DEFAULT 'player1' NOT NULL,
	`bio` text DEFAULT 'Colecionando mundos, histórias e zeramentos.' NOT NULL,
	`location` text DEFAULT 'Brasil' NOT NULL,
	`avatar_preset` text DEFAULT 'cyber' NOT NULL,
	`banner_game_id` integer,
	`favorite_genres_json` text DEFAULT '["Ação","RPG","Indie"]' NOT NULL,
	`onboarding_completed` integer DEFAULT false NOT NULL,
	`updated_at` integer NOT NULL
);
