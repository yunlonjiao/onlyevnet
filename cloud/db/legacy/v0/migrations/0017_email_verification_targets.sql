-- AUTH-01: verification links are bound to the address they were sent to.
-- pending_email keeps the current verified primary address usable until the new
-- address is confirmed. Existing rows are deliberately not backfilled as verified.
ALTER TABLE users ADD COLUMN pending_email TEXT;
ALTER TABLE auth_email_tokens ADD COLUMN target_email TEXT;
