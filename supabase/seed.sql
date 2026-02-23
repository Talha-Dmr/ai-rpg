-- Development seed data
-- Run with: supabase db seed

-- Note: This assumes you have auth users created through the auth system
-- For development, you may want to create test users via the API or Supabase Studio

-- Example test workspace (will need valid user_id from auth.users)
-- INSERT INTO workspaces (id, name, slug, plan) VALUES
--   (gen_random_uuid(), 'Test Workspace', 'test-workspace', 'pro');

-- Example test project
-- INSERT INTO projects (id, workspace_id, name, description, created_by) VALUES
--   (gen_random_uuid(), '<workspace-id>', 'Test Project', 'A test project for development', '<user-id>');

-- Example test world
-- INSERT INTO worlds (id, workspace_id, name, description, theme, is_public, created_by) VALUES
--   (gen_random_uuid(), '<workspace-id>', 'Eldoria', 'A fantasy realm of magic and adventure', 'fantasy', true, '<user-id>');

-- Example test campaign
-- INSERT INTO campaigns (id, workspace_id, name, description, status, created_by) VALUES
--   (gen_random_uuid(), '<workspace-id>', 'The Lost Mine', 'A classic adventure campaign', 'active', '<user-id>');

-- Example test character
-- INSERT INTO characters (id, campaign_id, user_id, name, race, class, level, stats, hp, max_hp, ac) VALUES
--   (
--     gen_random_uuid(),
--     '<campaign-id>',
--     '<user-id>',
--     'Aria Shadowmend',
--     'Elf',
--     'Ranger',
--     3,
--     '{"str": 12, "dex": 16, "con": 14, "int": 10, "wis": 14, "cha": 12}',
--     24,
--     24,
--     15
--   );
