"use client";

import * as React from "react";
import { CampaignsActionsBar } from "@/components/app/campaigns/campaigns-actions-bar";
import { CampaignGridCard } from "@/components/app/campaigns/campaign-grid-card";
import { JoinCampaignModal } from "@/components/app/campaigns/join-campaign-modal";
import { useWorkspaces, useCampaigns } from "@/hooks/use-api";

export default function CampaignsPage() {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [showJoinModal, setShowJoinModal] = React.useState(false);

  // Fetch workspaces
  const {
    workspaces,
    loading: loadingWorkspaces,
    error: workspacesError,
    createWorkspace,
  } = useWorkspaces();

  // Use first workspace
  const activeWorkspace = workspaces[0]?.id ?? null;

  // Fetch campaigns for active workspace
  const {
    campaigns,
    loading: loadingCampaigns,
    error: campaignsError,
    createCampaign,
    deleteCampaign,
  } = useCampaigns(activeWorkspace);

  const handleSelect = (id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleDeleteSelected = async () => {
    const ids = Array.from(selectedIds);
    await Promise.all(ids.map((id) => deleteCampaign(id)));
    setSelectedIds(new Set());
  };

  const handleJoinCampaign = (code: string) => {
    console.log("Join campaign with code:", code);
    setShowJoinModal(false);
  };

  const handleCreateNew = async () => {
    try {
      await createCampaign({
        name: "New Campaign",
        description: "A new adventure awaits",
      });
    } catch (err) {
      console.error("Failed to create campaign:", err);
    }
  };

  // Loading state
  if (loadingWorkspaces) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-foreground-muted">Loading...</div>
      </div>
    );
  }

  // Error state
  if (workspacesError || campaignsError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">
          Error: {workspacesError || campaignsError}
        </div>
      </div>
    );
  }

  const handleCreateWorkspace = async () => {
    try {
      await createWorkspace({
        name: "My Workspace",
        slug: `workspace-${Date.now()}`,
      });
    } catch (err) {
      console.error("Failed to create workspace:", err);
    }
  };

  // No workspace state
  if (!activeWorkspace) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-foreground-muted mb-4">
            You don&apos;t have any workspaces yet.
          </p>
          <button
            onClick={handleCreateWorkspace}
            className="text-primary hover:underline"
          >
            Create your first workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6 mb-4">
        <h1 className="text-2xl font-bold text-foreground">Campaigns</h1>
        <p className="text-foreground-muted mt-1">Your active campaigns</p>
      </div>

      {/* Actions Bar */}
      <div className="px-6 mb-6">
        <CampaignsActionsBar
          selectedCount={selectedIds.size}
          onDeleteSelected={handleDeleteSelected}
          onJoinCampaign={() => setShowJoinModal(true)}
          onCreateNew={handleCreateNew}
        />
      </div>

      {/* Campaign Grid */}
      <div className="px-6">
        {loadingCampaigns ? (
          <div className="text-center py-16">
            <p className="text-foreground-muted">Loading campaigns...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-foreground-muted mb-4">
              You don&apos;t have any campaigns yet.
            </p>
            <button
              onClick={handleCreateNew}
              className="text-primary hover:underline"
            >
              Create your first campaign
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {campaigns.map((campaign) => (
              <CampaignGridCard
                key={campaign.id}
                id={campaign.id}
                title={campaign.name}
                worldName={campaign.description || "No description"}
                worldBadge={campaign.name[0].toUpperCase()}
                fantasy={campaign.status}
                lastPlayed={new Date(campaign.updated_at).toLocaleDateString()}
                selected={selectedIds.has(campaign.id)}
                onSelect={(selected) => handleSelect(campaign.id, selected)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Join Campaign Modal */}
      <JoinCampaignModal
        open={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinCampaign}
      />
    </div>
  );
}
