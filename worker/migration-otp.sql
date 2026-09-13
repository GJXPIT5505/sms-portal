ALTER TABLE participants ADD COLUMN email TEXT;

CREATE TABLE otps (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL,
  pin TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (participant_id) REFERENCES participants(id) ON DELETE CASCADE
);
