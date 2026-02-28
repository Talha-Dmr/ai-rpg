-- Profiles & Notifications Migration
-- Adds user profiles and notification system

-- ============================================================================
-- PROFILES: User profile information
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- ============================================================================
-- PROFILE_NOTIFICATIONS: User notifications
-- ============================================================================
CREATE TABLE IF NOT EXISTS profile_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('invite', 'mention', 'system', 'combat', 'level_up', 'achievement')),
  title TEXT NOT NULL,
  body TEXT,
  data JSONB DEFAULT '{}',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON profile_notifications(recipient_profile_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON profile_notifications(recipient_profile_id, read_at) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_notifications_created ON profile_notifications(created_at DESC);

-- ============================================================================
-- TRIGGER: Auto-create profile on user signup
-- ============================================================================
CREATE OR REPLACE FUNCTION create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, display_name, username)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        split_part(NEW.email, '@', 1)
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS create_profile_trigger ON auth.users;
CREATE TRIGGER create_profile_trigger
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION create_profile_for_user();

-- ============================================================================
-- TRIGGER: Auto-update updated_at on profiles
-- ============================================================================
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- RLS POLICIES for profiles
-- ============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can view all profiles (for party/member display)
CREATE POLICY "Profiles are viewable by all authenticated users"
    ON profiles FOR SELECT
    TO authenticated
    USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Users can insert their own profile (though trigger handles this)
CREATE POLICY "Users can insert their own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- ============================================================================
-- RLS POLICIES for profile_notifications
-- ============================================================================
ALTER TABLE profile_notifications ENABLE ROW LEVEL SECURITY;

-- Users can only view their own notifications
CREATE POLICY "Users can view their own notifications"
    ON profile_notifications FOR SELECT
    USING (recipient_profile_id = auth.uid());

-- Users can only update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications"
    ON profile_notifications FOR UPDATE
    USING (recipient_profile_id = auth.uid());

-- Service role can insert notifications
CREATE POLICY "Service role can insert notifications"
    ON profile_notifications FOR INSERT
    WITH CHECK (true);

-- ============================================================================
-- FUNCTION: Create notification helper
-- ============================================================================
CREATE OR REPLACE FUNCTION create_notification(
    p_recipient_id UUID,
    p_type TEXT,
    p_title TEXT,
    p_body TEXT DEFAULT NULL,
    p_data JSONB DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
    v_notification_id UUID;
BEGIN
    INSERT INTO profile_notifications (
        recipient_profile_id,
        type,
        title,
        body,
        data
    ) VALUES (
        p_recipient_id,
        p_type,
        p_title,
        p_body,
        p_data
    ) RETURNING id INTO v_notification_id;

    RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- MIGRATE EXISTING DATA: Create profiles for existing users
-- ============================================================================
INSERT INTO profiles (id, display_name, username)
SELECT
    id,
    COALESCE(raw_user_meta_data->>'display_name', split_part(email, '@', 1)),
    split_part(email, '@', 1)
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;
