CREATE TABLE `challenge_players` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`device_hash` text NOT NULL,
	`nickname` text NOT NULL,
	`nickname_key` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_challenge_players_device_hash` ON `challenge_players` (`device_hash`);--> statement-breakpoint
CREATE UNIQUE INDEX `idx_challenge_players_nickname_key` ON `challenge_players` (`nickname_key`);--> statement-breakpoint
CREATE TABLE `challenge_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_id` integer NOT NULL,
	`challenge_date` text NOT NULL,
	`score` integer NOT NULL,
	`total_questions` integer NOT NULL,
	`duration_seconds` integer NOT NULL,
	`submitted_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `challenge_players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_challenge_submissions_player_date` ON `challenge_submissions` (`player_id`,`challenge_date`);--> statement-breakpoint
CREATE INDEX `idx_challenge_submissions_date_score` ON `challenge_submissions` (`challenge_date`,`score`);