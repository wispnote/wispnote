CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE note_embedding
(
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deleted    BOOLEAN          DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE       NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE,
    note_id    UUID                           NOT NULL REFERENCES note (id),
    member_id  UUID                           NOT NULL REFERENCES member (id),
    model      TEXT                           NOT NULL,
    embedding  vector(1536)                   NOT NULL
);

CREATE UNIQUE INDEX uq_note_embedding_note ON note_embedding (note_id);
CREATE INDEX idx_note_embedding_member ON note_embedding (member_id);

CREATE TABLE member_setting
(
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deleted                 BOOLEAN          DEFAULT FALSE NOT NULL,
    created_at              TIMESTAMP WITH TIME ZONE       NOT NULL,
    updated_at              TIMESTAMP WITH TIME ZONE,
    member_id               UUID                           NOT NULL REFERENCES member (id),
    semantic_search_enabled BOOLEAN          DEFAULT FALSE NOT NULL
);

CREATE UNIQUE INDEX uq_member_setting_member ON member_setting (member_id);

INSERT INTO feature_flag (feature_name, feature_enabled)
VALUES ('SEMANTIC_SEARCH', 0);
