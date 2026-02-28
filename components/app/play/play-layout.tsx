"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { PlaySidebar, PlaySidebarTab } from "./play-sidebar";
import { PlayRightPanel } from "./play-right-panel";
import { PlayHeader } from "./play-header";
import { ChatInterface } from "./chat-interface";
import { useCharacters } from "@/hooks/use-api";

interface PlayLayoutProps {
  campaignId: string;
  children?: React.ReactNode;
}

export function PlayLayout({ campaignId, children }: PlayLayoutProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<PlaySidebarTab>("play");

  // Fetch characters for this campaign
  const {
    characters,
    loading: charactersLoading,
    refetch: refetchCharacters,
  } = useCharacters(campaignId);

  // Redirect to character select if no characters found
  React.useEffect(() => {
    console.log("PlayLayout state:", {
      charactersLoading,
      charactersLength: characters.length,
      campaignId,
    });
    if (!charactersLoading && characters.length === 0) {
      console.log("Redirecting to character select...");
      router.push(`/app/${campaignId}/lobby/character-select`);
    }
  }, [charactersLoading, characters.length, router, campaignId]);

  // Auto-select first character (for now, in future add character selector)
  const selectedCharacter = React.useMemo(() => {
    return characters.length > 0 ? characters[0] : null;
  }, [characters]);

  // Show loading while checking for characters
  if (charactersLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-foreground-muted">Loading...</div>
      </div>
    );
  }

  // Don't render if no characters (redirecting)
  if (characters.length === 0) {
    return null;
  }

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      {/* Top Header */}
      <PlayHeader
        campaignId={campaignId}
        sidebarCollapsed={sidebarCollapsed}
        rightPanelCollapsed={rightPanelCollapsed}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        onToggleRightPanel={() => setRightPanelCollapsed(!rightPanelCollapsed)}
      />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <PlaySidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <ChatInterface campaignId={campaignId} />
        </main>

        {/* Right Panel */}
        {!rightPanelCollapsed && (
          <PlayRightPanel
            collapsed={rightPanelCollapsed}
            character={selectedCharacter}
            characterLoading={charactersLoading}
            campaignId={campaignId}
            onCharacterUpdate={() => refetchCharacters()}
          />
        )}
      </div>
    </div>
  );
}
