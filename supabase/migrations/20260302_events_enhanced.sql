-- Events Enhanced Migration
-- Adds dice roll tracking, character mentions, and GM continue mode

-- ============================================================================
-- EVENTS_ROLL: Track individual dice rolls
-- ============================================================================
CREATE TABLE IF NOT EXISTS events_roll (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  roll_type TEXT NOT NULL, -- attack, skill_check, saving_throw, damage, etc.
  dice_notation TEXT, -- e.g., "1d20+5", "2d6"
  result INT NOT NULL, -- The raw dice result
  modifier INT DEFAULT 0, -- Modifier applied
  total INT NOT NULL, -- Final result (result + modifier)
  is_critical BOOLEAN DEFAULT false, -- Natural 20 or 1
  roll_data JSONB DEFAULT '{}', -- Additional data (advantage/disadvantage, etc.)
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_roll_event ON events_roll(event_id);
CREATE INDEX IF NOT EXISTS idx_events_roll_type ON events_roll(roll_type);

-- ============================================================================
-- EVENTS_CHARACTER_MENTIONS: Track characters mentioned in events
-- ============================================================================
CREATE TABLE IF NOT EXISTS events_character_mentions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(event_id, character_id)
);

CREATE INDEX IF NOT EXISTS idx_events_mentions_event ON events_character_mentions(event_id);
CREATE INDEX IF NOT EXISTS idx_events_mentions_character ON events_character_mentions(character_id);

-- ============================================================================
-- CAMPAIGNS: Add GM continue mode
-- ============================================================================
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS gm_continue_mode TEXT DEFAULT 'manual'
  CHECK (gm_continue_mode IN ('manual', 'continue', 'auto'));

-- ============================================================================
-- RLS POLICIES for events_roll
-- ============================================================================
ALTER TABLE events_roll ENABLE ROW LEVEL SECURITY;

-- Users can view rolls for events in campaigns they are members of
CREATE POLICY "Users can view event rolls in their campaigns"
    ON events_roll FOR SELECT
    USING (
        event_id IN (
            SELECT id FROM events WHERE campaign_id IN (
                SELECT campaign_id FROM campaigns_profiles WHERE user_id = auth.uid()
            )
        )
        OR event_id IN (
            SELECT id FROM events WHERE campaign_id IN (
                SELECT id FROM campaigns WHERE created_by = auth.uid()
            )
        )
    );

-- System can insert rolls (via service role or triggers)
CREATE POLICY "Service role can insert event rolls"
    ON events_roll FOR INSERT
    WITH CHECK (true);

-- ============================================================================
-- RLS POLICIES for events_character_mentions
-- ============================================================================
ALTER TABLE events_character_mentions ENABLE ROW LEVEL SECURITY;

-- Users can view mentions for events in campaigns they are members of
CREATE POLICY "Users can view event mentions in their campaigns"
    ON events_character_mentions FOR SELECT
    USING (
        event_id IN (
            SELECT id FROM events WHERE campaign_id IN (
                SELECT campaign_id FROM campaigns_profiles WHERE user_id = auth.uid()
            )
        )
        OR event_id IN (
            SELECT id FROM events WHERE campaign_id IN (
                SELECT id FROM campaigns WHERE created_by = auth.uid()
            )
        )
    );

-- System can insert mentions (via service role or triggers)
CREATE POLICY "Service role can insert event mentions"
    ON events_character_mentions FOR INSERT
    WITH CHECK (true);

-- ============================================================================
-- FUNCTION: Extract character mentions from event content
-- ============================================================================
CREATE OR REPLACE FUNCTION extract_character_mentions()
RETURNS TRIGGER AS $$
DECLARE
    mention_pattern TEXT := '@\[([^\]]+)\]\(([a-f0-9-]+)\)';
    match TEXT;
    char_id UUID;
BEGIN
    -- Delete existing mentions for this event
    DELETE FROM events_character_mentions WHERE event_id = NEW.id;

    -- Extract mentions from content using regex
    -- Pattern matches @[Character Name](uuid)
    FOR match IN
        SELECT regexp_matches(NEW.content, mention_pattern, 'g')
    LOOP
        -- Try to parse the UUID
        BEGIN
            char_id := match[2]::UUID;

            -- Insert mention if character exists
            IF EXISTS (SELECT 1 FROM characters WHERE id = char_id) THEN
                INSERT INTO events_character_mentions (event_id, character_id)
                VALUES (NEW.id, char_id)
                ON CONFLICT DO NOTHING;
            END IF;
        EXCEPTION WHEN OTHERS THEN
            -- Invalid UUID, skip
            NULL;
        END;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to extract mentions on event creation/update
DROP TRIGGER IF EXISTS extract_mentions_trigger ON events;
CREATE TRIGGER extract_mentions_trigger
    AFTER INSERT OR UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION extract_character_mentions();
