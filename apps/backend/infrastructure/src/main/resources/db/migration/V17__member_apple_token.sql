CREATE TABLE member_apple_token
(
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deleted       BOOLEAN          DEFAULT FALSE NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE       NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE,
    member_id     UUID                           NOT NULL REFERENCES member (id),
    client_id     TEXT                           NOT NULL,
    refresh_token TEXT
);

CREATE UNIQUE INDEX uq_member_apple_token_member_client ON member_apple_token (member_id, client_id) WHERE deleted = FALSE;
