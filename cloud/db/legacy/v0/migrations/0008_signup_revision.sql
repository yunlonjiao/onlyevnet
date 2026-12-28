-- Sign-up forms keep the field identity they were created with. Each config
-- change bumps revision so an already-open public page can detect the change
-- instead of submitting old positional values into new questions.
ALTER TABLE signup_forms ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
