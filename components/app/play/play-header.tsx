"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import {
  PanelLeftClose,
  PanelLeft,
  PanelRightClose,
  PanelRight,
  Bell,
  Image,
  Home,
} from "lucide-react";

interface PlayHeaderProps {
  campaignId: string;
  sidebarCollapsed: boolean;
  rightPanelCollapsed: boolean;
  onToggleSidebar: () => void;
  onToggleRightPanel: () => void;
}

export function PlayHeader({
  campaignId,
  sidebarCollapsed,
  rightPanelCollapsed,
  onToggleSidebar,
  onToggleRightPanel,
}: PlayHeaderProps) {
  const [showBackground, setShowBackground] = React.useState(true);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-surface px-4 shrink-0">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary hover:bg-primary-hover transition-colors"
        >
          <span className="text-primary-foreground font-bold text-sm">F</span>
        </Link>

        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleSidebar}
          icon={
            sidebarCollapsed ? (
              <PanelLeft className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )
          }
        >
          {sidebarCollapsed ? "Show" : "Hide"}
        </Button>
      </div>

      {/* Center Section */}
      <div className="flex items-center gap-2">
        <Button
          variant={showBackground ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setShowBackground(!showBackground)}
          icon={<Image className="h-4 w-4" />}
        >
          Background
        </Button>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleRightPanel}
          icon={
            rightPanelCollapsed ? (
              <PanelRight className="h-4 w-4" />
            ) : (
              <PanelRightClose className="h-4 w-4" />
            )
          }
        />

        <div className="w-px h-6 bg-border" />

        <Button
          variant="ghost"
          size="sm"
          className="relative"
          icon={<Bell className="h-4 w-4" />}
        >
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
        </Button>

        <Link href="/settings">
          <Avatar size="sm" src={null} alt="User" />
        </Link>
      </div>
    </header>
  );
}
