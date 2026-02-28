-- Party Management System Migration
-- Adds invite codes, party membership, and character party status

-- ============================================================================
-- CAMPAIGNS: Add invite_code field
-- Using substring of UUID as invite code (12 hex chars = 6 bytes)
-- ============================================================================
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE DEFAULT substring(gen_random_uuid()::text, 1, 12);
CREATE INDEX IF NOT EXISTS idx_campaigns_invite_code ON campaigns(invite_code);

-- ============================================================================
-- CAMPAIGNS_PROFILES: Party membership table
-- ============================================================================
CREATE TABLE IF NOT EXISTS campaigns_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('host', 'admin', 'player')),
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(campaign_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_campaigns_profiles_campaign ON campaigns_profiles(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_profiles_user ON campaigns_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_profiles_character ON campaigns_profiles(character_id);

-- ============================================================================
-- CHARACTERS: Add party-related fields
-- ============================================================================
ALTER TABLE characters ADD COLUMN IF NOT EXISTS in_party BOOLEAN DEFAULT false;
ALTER TABLE characters ADD COLUMN IF NOT EXISTS is_npc BOOLEAN DEFAULT false;

-- ============================================================================
-- FUNCTION: Auto-add campaign creator as host
-- ============================================================================
CREATE OR REPLACE FUNCTION add_campaign_host()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO campaigns_profiles (campaign_id, user_id, role)
    VALUES (NEW.id, NEW.created_by, 'host');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for new campaigns
DROP TRIGGER IF EXISTS add_campaign_host_trigger ON campaigns;
CREATE TRIGGER add_campaign_host_trigger
    AFTER INSERT ON campaigns
    FOR EACH ROW EXECUTE FUNCTION add_campaign_host();

-- ============================================================================
-- FUNCTION: Auto-generate invite code if not provided
-- ============================================================================
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.invite_code IS NULL THEN
        NEW.invite_code := substring(gen_random_uuid()::text, 1, 12);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS generate_invite_code_trigger ON campaigns;
CREATE TRIGGER generate_invite_code_trigger
    BEFORE INSERT ON campaigns
    FOR EACH ROW EXECUTE FUNCTION generate_invite_code();

-- ============================================================================
-- RLS POLICIES for campaigns_profiles
-- ============================================================================
ALTER TABLE campaigns_profiles ENABLE ROW LEVEL SECURITY;

-- Users can view profiles for campaigns they are members of
DROP POLICY IF EXISTS "Users can view campaign profiles they are members of" ON campaigns_profiles;
CREATE POLICY "Users can view campaign profiles they are members of"
    ON campaigns_profiles FOR SELECT
    USING (
        campaign_id IN (
            SELECT campaign_id FROM campaigns_profiles WHERE user_id = auth.uid()
        )
        OR campaign_id IN (
            SELECT id FROM campaigns WHERE created_by = auth.uid()
        )
    );

-- Users can insert their own profile (join campaign)
DROP POLICY IF EXISTS "Users can join campaigns" ON campaigns_profiles;
CREATE POLICY "Users can join campaigns"
    ON campaigns_profiles FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Users can update their own profile (select character)
DROP POLICY IF EXISTS "Users can update their own campaign profile" ON campaigns_profiles;
CREATE POLICY "Users can update their own campaign profile"
    ON campaigns_profiles FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Hosts/admins can delete any profile (kick members)
DROP POLICY IF EXISTS "Hosts and admins can kick members" ON campaigns_profiles;
CREATE POLICY "Hosts and admins can kick members"
    ON campaigns_profiles FOR DELETE
    USING (
        user_id = auth.uid()
        OR (
            campaign_id IN (
                SELECT campaign_id FROM campaigns_profiles
                WHERE user_id = auth.uid() AND role IN ('host', 'admin')
            )
        )
    );

-- ============================================================================
-- MIGRATE EXISTING DATA: Add existing campaign creators as hosts
-- ============================================================================
INSERT INTO campaigns_profiles (campaign_id, user_id, role)
SELECT id, created_by, 'host'
FROM campaigns
WHERE id NOT IN (SELECT campaign_id FROM campaigns_profiles WHERE role = 'host')
ON CONFLICT (campaign_id, user_id) DO UPDATE SET role = 'host';
