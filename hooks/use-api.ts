"use client";

import * as React from "react";
import { api, Campaign, Workspace } from "@/lib/api-client";

// Hook for fetching user's workspaces
export function useWorkspaces() {
  const [workspaces, setWorkspaces] = React.useState<Workspace[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .listWorkspaces()
      .then(setWorkspaces)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { workspaces, loading, error, refetch: () => setLoading(true) };
}

// Hook for fetching campaigns in a workspace
export function useCampaigns(workspaceId: string | null) {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!workspaceId) {
      setCampaigns([]);
      return;
    }

    setLoading(true);
    api
      .listCampaigns(workspaceId)
      .then(setCampaigns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const createCampaign = async (data: {
    name: string;
    description?: string;
  }) => {
    if (!workspaceId) return null;
    const campaign = await api.createCampaign({
      ...data,
      workspace_id: workspaceId,
    });
    setCampaigns((prev) => [...prev, campaign]);
    return campaign;
  };

  const deleteCampaign = async (id: string) => {
    await api.deleteCampaign(id);
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  return { campaigns, loading, error, createCampaign, deleteCampaign };
}
