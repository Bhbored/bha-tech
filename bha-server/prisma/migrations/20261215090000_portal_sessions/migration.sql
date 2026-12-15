CREATE TABLE "portal_sessions" (
  "token_hash" TEXT NOT NULL PRIMARY KEY,
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "expires_at" TIMESTAMPTZ(6) NOT NULL
);

CREATE INDEX "portal_sessions_user_id_idx" ON "portal_sessions"("user_id");
CREATE INDEX "portal_sessions_expires_at_idx" ON "portal_sessions"("expires_at");
