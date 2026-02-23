"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { PlaySidebar, PlaySidebarTab } from "./play-sidebar";
import { PlayRightPanel } from "./play-right-panel";
import { PlayHeader } from "./play-header";
import { ChatInterface } from "./chat-interface";

interface PlayLayoutProps {
  campaignId: string;
  children?: React.ReactNode;
}

export function PlayLayout({ campaignId, children }: PlayLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<PlaySidebarTab>("play");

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
          <PlayRightPanel collapsed={rightPanelCollapsed} />
        )}
      </div>
    </div>
  );
}
