import { env } from "cloudflare:workers";

let schemaReady: Promise<void> | null = null;

export function learningDb(): D1Database {
  if (!env.DB) throw new Error("Learning database is not connected yet.");
  return env.DB;
}

export function ensureLearningSchema() {
  if (!schemaReady) {
    const d1 = learningDb();
    schemaReady = d1.batch([
      d1.prepare(`CREATE TABLE IF NOT EXISTS challenge_players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        device_hash TEXT NOT NULL,
        nickname TEXT NOT NULL,
        nickname_key TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`),
      d1.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_players_device_hash ON challenge_players(device_hash)"),
      d1.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_players_nickname_key ON challenge_players(nickname_key)"),
      d1.prepare(`CREATE TABLE IF NOT EXISTS challenge_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_id INTEGER NOT NULL REFERENCES challenge_players(id) ON DELETE CASCADE,
        challenge_date TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        duration_seconds INTEGER NOT NULL,
        submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`),
      d1.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_submissions_player_date ON challenge_submissions(player_id, challenge_date)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS idx_challenge_submissions_date_score ON challenge_submissions(challenge_date, score)"),
      d1.prepare(`CREATE TABLE IF NOT EXISTS challenge_answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_id INTEGER NOT NULL REFERENCES challenge_players(id) ON DELETE CASCADE,
        challenge_date TEXT NOT NULL,
        question_id TEXT NOT NULL,
        topic TEXT NOT NULL,
        level TEXT NOT NULL,
        selected_index INTEGER NOT NULL,
        correct_index INTEGER NOT NULL,
        is_correct INTEGER NOT NULL,
        answered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`),
      d1.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_answers_player_date_question ON challenge_answers(player_id, challenge_date, question_id)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS idx_challenge_answers_player_topic ON challenge_answers(player_id, topic)"),
      d1.prepare(`CREATE TABLE IF NOT EXISTS challenge_mistakes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_id INTEGER NOT NULL REFERENCES challenge_players(id) ON DELETE CASCADE,
        question_id TEXT NOT NULL,
        wrong_count INTEGER NOT NULL DEFAULT 1,
        practice_correct_count INTEGER NOT NULL DEFAULT 0,
        last_wrong_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        resolved_at TEXT
      )`),
      d1.prepare("CREATE UNIQUE INDEX IF NOT EXISTS idx_challenge_mistakes_player_question ON challenge_mistakes(player_id, question_id)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS idx_challenge_mistakes_player_resolved ON challenge_mistakes(player_id, resolved_at)"),
      d1.prepare("PRAGMA optimize"),
    ]).then(() => undefined).catch((error) => { schemaReady = null; throw error; });
  }
  return schemaReady;
}

export async function hashDevice(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function validDeviceId(value: unknown): value is string {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

export async function playerForDevice(deviceId: string) {
  return learningDb().prepare("SELECT id, nickname FROM challenge_players WHERE device_hash = ?")
    .bind(await hashDevice(deviceId)).first<{ id: number; nickname: string }>();
}

export async function streakFor(playerId: number, today: string) {
  const result = await learningDb().prepare("SELECT challenge_date FROM challenge_submissions WHERE player_id = ? ORDER BY challenge_date DESC LIMIT 365").bind(playerId).all<{ challenge_date: string }>();
  const dates = new Set(result.results.map((row) => row.challenge_date));
  let streak = 0;
  const cursor = new Date(`${today}T00:00:00Z`);
  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}
