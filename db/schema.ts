import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const challengePlayers = sqliteTable("challenge_players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  deviceHash: text("device_hash").notNull(),
  nickname: text("nickname").notNull(),
  nicknameKey: text("nickname_key").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("idx_challenge_players_device_hash").on(table.deviceHash),
  uniqueIndex("idx_challenge_players_nickname_key").on(table.nicknameKey),
]);

export const challengeSubmissions = sqliteTable("challenge_submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerId: integer("player_id").notNull().references(() => challengePlayers.id, { onDelete: "cascade" }),
  challengeDate: text("challenge_date").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  durationSeconds: integer("duration_seconds").notNull(),
  submittedAt: text("submitted_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("idx_challenge_submissions_player_date").on(table.playerId, table.challengeDate),
  index("idx_challenge_submissions_date_score").on(table.challengeDate, table.score),
]);

export const challengeAnswers = sqliteTable("challenge_answers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerId: integer("player_id").notNull().references(() => challengePlayers.id, { onDelete: "cascade" }),
  challengeDate: text("challenge_date").notNull(),
  questionId: text("question_id").notNull(),
  topic: text("topic").notNull(),
  level: text("level").notNull(),
  selectedIndex: integer("selected_index").notNull(),
  correctIndex: integer("correct_index").notNull(),
  isCorrect: integer("is_correct", { mode: "boolean" }).notNull(),
  answeredAt: text("answered_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("idx_challenge_answers_player_date_question").on(table.playerId, table.challengeDate, table.questionId),
  index("idx_challenge_answers_player_topic").on(table.playerId, table.topic),
]);

export const challengeMistakes = sqliteTable("challenge_mistakes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerId: integer("player_id").notNull().references(() => challengePlayers.id, { onDelete: "cascade" }),
  questionId: text("question_id").notNull(),
  wrongCount: integer("wrong_count").notNull().default(1),
  practiceCorrectCount: integer("practice_correct_count").notNull().default(0),
  lastWrongAt: text("last_wrong_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  resolvedAt: text("resolved_at"),
}, (table) => [
  uniqueIndex("idx_challenge_mistakes_player_question").on(table.playerId, table.questionId),
  index("idx_challenge_mistakes_player_resolved").on(table.playerId, table.resolvedAt),
]);
