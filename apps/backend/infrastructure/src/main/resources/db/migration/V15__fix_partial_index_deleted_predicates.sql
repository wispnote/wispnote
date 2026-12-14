DROP INDEX IF EXISTS idx_automation_member_created;
CREATE INDEX IF NOT EXISTS idx_automation_member_created ON automation (member_id, created_at DESC) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_automation_member_enabled;
CREATE INDEX IF NOT EXISTS idx_automation_member_enabled ON automation (member_id) WHERE deleted = FALSE AND enabled = TRUE;

DROP INDEX IF EXISTS idx_automation_suggestion_order;
CREATE INDEX IF NOT EXISTS idx_automation_suggestion_order ON automation_suggestion (sort_order) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_member_access_status;
CREATE INDEX IF NOT EXISTS idx_member_access_status ON member (access_status, created_at) WHERE deleted = FALSE;

DROP INDEX IF EXISTS uq_member_email;
CREATE UNIQUE INDEX IF NOT EXISTS uq_member_email ON member (email) WHERE deleted = FALSE;

DROP INDEX IF EXISTS uq_member_google_id;
CREATE UNIQUE INDEX IF NOT EXISTS uq_member_google_id ON member (google_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_note_member_created;
CREATE INDEX IF NOT EXISTS idx_note_member_created ON note (member_id, created_at DESC) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_note_source_live;
CREATE INDEX IF NOT EXISTS idx_note_source_live ON note (source_id, created_at DESC) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_note_group_member;
CREATE INDEX IF NOT EXISTS idx_note_group_member ON note_group (member_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS uq_note_group_member_title;
CREATE UNIQUE INDEX IF NOT EXISTS uq_note_group_member_title ON note_group (member_id, title) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_note_group_note_group;
CREATE INDEX IF NOT EXISTS idx_note_group_note_group ON note_group_note (note_group_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_note_group_note_note;
CREATE INDEX IF NOT EXISTS idx_note_group_note_note ON note_group_note (note_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS uq_note_group_note_membership;
CREATE UNIQUE INDEX IF NOT EXISTS uq_note_group_note_membership ON note_group_note (note_group_id, note_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS idx_source_member;
CREATE INDEX IF NOT EXISTS idx_source_member ON source (member_id) WHERE deleted = FALSE;

DROP INDEX IF EXISTS uq_source_member_key;
CREATE UNIQUE INDEX IF NOT EXISTS uq_source_member_key ON source (member_id, key) WHERE deleted = FALSE;
