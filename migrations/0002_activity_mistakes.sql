CREATE TABLE IF NOT EXISTS activity_mistakes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  activity_title TEXT NOT NULL,
  question_id TEXT NOT NULL,
  prompt TEXT NOT NULL,
  selected_answer TEXT,
  correct_answer TEXT NOT NULL,
  category TEXT,
  wrong_count INTEGER NOT NULL DEFAULT 1,
  practice_correct_count INTEGER NOT NULL DEFAULT 0,
  first_wrong_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_wrong_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT,
  metadata_json TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_activity_mistake_unique
ON activity_mistakes(user_id, activity_id, question_id);

CREATE INDEX IF NOT EXISTS idx_activity_mistakes_user
ON activity_mistakes(user_id);

CREATE INDEX IF NOT EXISTS idx_activity_mistakes_open
ON activity_mistakes(user_id, resolved_at);

CREATE INDEX IF NOT EXISTS idx_activity_mistakes_activity
ON activity_mistakes(user_id, activity_id);
