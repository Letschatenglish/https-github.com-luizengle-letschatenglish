CREATE TABLE IF NOT EXISTS `nfl_pickem_players` (
	`player_key` text PRIMARY KEY NOT NULL,
	`player_name` text NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `nfl_pickem_picks` (
	`player_key` text NOT NULL,
	`game_id` integer NOT NULL,
	`selected_team` text NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`player_key`, `game_id`)
);
