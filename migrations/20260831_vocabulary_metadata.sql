-- Let's Chat English
-- Preserve grammatical metadata on the existing account vocabulary store.

ALTER TABLE vocabulary_flashcards
ADD COLUMN part_of_speech TEXT NOT NULL DEFAULT '';

INSERT OR REPLACE INTO schema_meta (key, value)
VALUES ('vocabulary_schema_version', '2');
