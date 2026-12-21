CREATE TABLE favorites (
  user_id INTEGER NOT NULL REFERENCES users (id),
  program_id INTEGER NOT NULL REFERENCES programs (id),
  PRIMARY KEY (user_id, program_id)
);

PRAGMA user_version = 3;
