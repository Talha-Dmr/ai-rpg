-- Fix RLS policies - campaigns select policy
-- Drop and recreate the campaigns_select policy

DROP POLICY IF EXISTS "campaigns_select" ON campaigns;

CREATE POLICY "campaigns_select" ON campaigns
  FOR SELECT USING (
    workspace_id IN (SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid())
  );
