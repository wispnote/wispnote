ALTER TABLE member
    ADD COLUMN apple_id TEXT;

CREATE UNIQUE INDEX uq_member_apple_id ON member (apple_id) WHERE deleted = FALSE;
