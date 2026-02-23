"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  Play,
  User,
  Users,
  ScrollText,
  Globe,
  Brain,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export type PlaySidebarTab =
  | "play"
  | "character"
  | "party"
  | "quest"
  | "world"
  | "memory"
  | "settings";

interface TabConfig {
  id: PlaySidebarTab;
  label: string;
  icon: React.ElementType;
}

const tabs: TabConfig[] = [
  { id: "play", label: "Play", icon: Play },
  { id: "character", label: "Character", icon: User },
  { id: "party", label: "Party", icon: Users },
  { id: "quest", label: "Quest", icon: ScrollText },
  { id: "world", label: "World", icon: Globe },
  { id: "memory", label: "Memory", icon: Brain },
  { id: "settings", label: "Settings", icon: Settings },
];

interface PlaySidebarProps {
  activeTab: PlaySidebarTab;
  onTabChange: (tab: PlaySidebarTab) => void;
  collapsed?: boolean;
  onToggle?: () => void;
}

export function PlaySidebar({
  activeTab,
  onTabChange,
  collapsed = false,
  onToggle,
}: PlaySidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col border-r border-border bg-surface transition-all duration-300",
        collapsed ? "w-12" : "w-56",
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center h-10 border-b border-border text-foreground-muted hover:text-foreground hover:bg-secondary transition-colors"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>

      {/* Navigation */}
      <nav className="flex-1 py-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-muted text-primary"
                  : "text-foreground-muted hover:bg-secondary hover:text-foreground",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? tab.label : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{tab.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Content Area (changes based on active tab) */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto border-t border-border p-3">
          <SidebarContent tab={activeTab} />
        </div>
      )}
    </aside>
  );
}

function SidebarContent({ tab }: { tab: PlaySidebarTab }) {
  switch (tab) {
    case "play":
      return (
        <div className="text-sm text-foreground-muted">
          <p className="font-medium text-foreground mb-2">Quick Actions</p>
          <ul className="space-y-1">
            <li className="cursor-pointer hover:text-primary">Roll Dice</li>
            <li className="cursor-pointer hover:text-primary">
              Check Inventory
            </li>
            <li className="cursor-pointer hover:text-primary">Rest</li>
          </ul>
        </div>
      );
    case "character":
      return (
        <div className="text-sm">
          <p className="font-medium text-foreground mb-2">Thorin Ironforge</p>
          <p className="text-foreground-muted">Dwarf Fighter - Level 5</p>
        </div>
      );
    case "party":
      return (
        <div className="text-sm">
          <p className="font-medium text-foreground mb-2">Party Members</p>
          <ul className="space-y-2">
            <li className="text-foreground-muted">Thorin Ironforge (You)</li>
            <li className="text-foreground-muted">Elara Moonshadow</li>
            <li className="text-foreground-muted">Grimjaw</li>
          </ul>
        </div>
      );
    case "quest":
      return (
        <div className="text-sm">
          <p className="font-medium text-foreground mb-2">Active Quest</p>
          <p className="text-foreground-muted">
            Find the lost artifacts of Eldoria
          </p>
        </div>
      );
    default:
      return null;
  }
}
