CREATE TABLE `challenge_answers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_id` integer NOT NULL,
	`challenge_date` text NOT NULL,
	`question_id` text NOT NULL,
	`topic` text NOT NULL,
	`level` text NOT NULL,
	`selected_index` integer NOT NULL,
	`correct_index` integer NOT NULL,
	`is_correct` integer NOT NULL,
	`answered_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `challenge_players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_challenge_answers_player_date_question` ON `challenge_answers` (`player_id`,`challenge_date`,`question_id`);--> statement-breakpoint
CREATE INDEX `idx_challenge_answers_player_topic` ON `challenge_answers` (`player_id`,`topic`);--> statement-breakpoint
CREATE TABLE `challenge_mistakes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_id` integer NOT NULL,
	`question_id` text NOT NULL,
	`wrong_count` integer DEFAULT 1 NOT NULL,
	`practice_correct_count` integer DEFAULT 0 NOT NULL,
	`last_wrong_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`resolved_at` text,
	FOREIGN KEY (`player_id`) REFERENCES `challenge_players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_challenge_mistakes_player_question` ON `challenge_mistakes` (`player_id`,`question_id`);--> statement-breakpoint
CREATE INDEX `idx_challenge_mistakes_player_resolved` ON `challenge_mistakes` (`player_id`,`resolved_at`);