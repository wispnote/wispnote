-- Up Migration

CREATE TABLE oauth_app
(
    id            TEXT PRIMARY KEY,
    name          TEXT,
    redirect_uris TEXT[]                   NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE oauth_grant
(
    id            UUID PRIMARY KEY,
    member_id     UUID                     NOT NULL,
    app_id        TEXT                     NOT NULL REFERENCES oauth_app (id),
    scopes        TEXT[]                   NOT NULL,
    member_tokens BYTEA                    NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    last_used_at  TIMESTAMP WITH TIME ZONE,
    revoked_at    TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_oauth_grant_member ON oauth_grant (member_id) WHERE revoked_at IS NULL;

CREATE TABLE oauth_request
(
    id                   UUID PRIMARY KEY,
    app_id               TEXT                     NOT NULL REFERENCES oauth_app (id),
    redirect_uri         TEXT                     NOT NULL,
    code_challenge       TEXT                     NOT NULL,
    scopes               TEXT[]                   NOT NULL,
    state                TEXT,
    resource             TEXT,
    google_code_verifier TEXT,
    member_id            UUID,
    member_email         TEXT,
    member_tokens        BYTEA,
    expires_at           TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE oauth_code
(
    code_hash      TEXT PRIMARY KEY,
    grant_id       UUID                     NOT NULL REFERENCES oauth_grant (id),
    redirect_uri   TEXT                     NOT NULL,
    code_challenge TEXT                     NOT NULL,
    resource       TEXT,
    expires_at     TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at        TIMESTAMP WITH TIME ZONE
);

CREATE TABLE oauth_token
(
    token_hash TEXT PRIMARY KEY,
    grant_id   UUID                     NOT NULL REFERENCES oauth_grant (id),
    kind       TEXT                     NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    revoked_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_oauth_token_grant ON oauth_token (grant_id);
