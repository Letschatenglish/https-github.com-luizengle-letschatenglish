-- Let's Chat English
-- Account-synced vocabulary flashcards and spaced-review progress.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS vocabulary_flashcards (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    term TEXT NOT NULL COLLATE NOCASE,
    phonics TEXT NOT NULL DEFAULT '',
    meaning TEXT NOT NULL,
    sentence TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, term),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_flashcards_user_updated
ON vocabulary_flashcards(user_id, updated_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_vocabulary_flashcards_user_term
ON vocabulary_flashcards(user_id, term COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS vocabulary_flashcard_reviews (
    user_id TEXT NOT NULL,
    card_id TEXT NOT NULL,
    box INTEGER NOT NULL DEFAULT 0 CHECK (box BETWEEN 0 AND 5),
    review_count INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    last_reviewed_at TEXT,
    next_review_at TEXT,
    PRIMARY KEY (user_id, card_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (card_id) REFERENCES vocabulary_flashcards(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_vocabulary_reviews_user_due
ON vocabulary_flashcard_reviews(user_id, next_review_at);

INSERT OR REPLACE INTO schema_meta (key, value)
VALUES ('vocabulary_schema_version', '1');
