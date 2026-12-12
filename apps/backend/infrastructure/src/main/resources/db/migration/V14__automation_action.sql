ALTER TABLE automation
    ALTER COLUMN rule_text DROP NOT NULL,
    ADD COLUMN action_type          TEXT,
    ADD COLUMN condition            TEXT,
    ADD COLUMN required_group_id    UUID,
    ADD COLUMN required_group_title TEXT;
