"use client";

import * as React from "react";
import { CampaignsActionsBar } from "@/components/app/campaigns/campaigns-actions-bar";
import { CampaignGridCard } from "@/components/app/campaigns/campaign-grid-card";
import { JoinCampaignModal } from "@/components/app/campaigns/join-campaign-modal";

// Mock data
const mockCampaigns = [
  {
    id: "1",
    title: "Shadows of Eldoria",
    worldName: "Eldoria - Realm of Magic",
    worldBadge: "E",
    fantasy: "Fantasy",
    characterName: "Thorin Ironforge",
    lastPlayed: "2 hours ago",
  },
  {
    id: "2",
    title: "Space Frontier",
    worldName: "Nebula Station",
    worldBadge: "N",
    fantasy: "Sci-Fi",
    characterName: "Captain Nova",
    lastPlayed: "Yesterday",
  },
  {
    id: "3",
    title: "The Lost Kingdom",
    worldName: "Aethoria",
    worldBadge: "A",
    fantasy: "Dark Fantasy",
    isSetup: true,
    lastPlayed: "3 days ago",
  },
  {
    id: "4",
    title: "Cyberpunk Streets",
    worldName: "Neon City",
    worldBadge: "N",
    fantasy: "Cyberpunk",
    characterName: "Blade Runner",
    lastPlayed: "1 week ago",
  },
  {
    id: "5",
    title: "Mystic Academy",
    worldName: "Arcanum Institute",
    worldBadge: "A",
    fantasy: "Fantasy",
    characterName: "Apprentice Maya",
    lastPlayed: "2 weeks ago",
  },
];

export default function CampaignsPage() {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [showJoinModal, setShowJoinModal] = React.useState(false);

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

  const handleDeleteSelected = () => {
    console.log("Delete selected:", Array.from(selectedIds));
    setSelectedIds(new Set());
  };

  const handleJoinCampaign = (code: string) => {
    console.log("Join campaign with code:", code);
    setShowJoinModal(false);
  };

  const handleCreateNew = () => {
    console.log("Create new campaign");
  };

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
        {mockCampaigns.length === 0 ? (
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
            {mockCampaigns.map((campaign) => (
              <CampaignGridCard
                key={campaign.id}
                {...campaign}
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
