"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { supabase } from "@/lib/api-client";
import {
  Home,
  Compass,
  ScrollText,
  Hammer,
  Image,
  Gift,
  MessageSquare,
  HelpCircle,
  Bell,
  MessageCircle,
  Bug,
  Plus,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeft,
  LogOut,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const mainNavItems: NavItem[] = [
  { label: "Home", href: "/app", icon: Home },
  { label: "Discover", href: "/app/discover", icon: Compass },
  { label: "Campaigns", href: "/app/campaigns", icon: ScrollText },
  { label: "Workshop", href: "/app/workshop", icon: Hammer },
  { label: "Image Studio", href: "/app/image-studio", icon: Image },
];

const footerNavItems: NavItem[] = [
  { label: "Claim Credits", href: "/credits", icon: Gift },
  { label: "Feedback Portal", href: "/feedback", icon: MessageSquare },
  { label: "Help Center", href: "/help", icon: HelpCircle },
  { label: "Updates", href: "/updates", icon: Bell },
  { label: "Discord", href: "https://discord.gg/fables", icon: MessageCircle },
  { label: "Bug Report", href: "/bug-report", icon: Bug },
];

interface AppSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export function AppSidebar({ collapsed = false, onToggle }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [footerExpanded, setFooterExpanded] = React.useState(!collapsed);

  const handleLogout = async () => {
    // Clear dev session
    localStorage.removeItem("dev_session");

    // Sign out from Supabase
    await supabase.auth.signOut();

    // Redirect to login
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-border bg-surface transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-4">
        {!collapsed && (
          <Link href="/app" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">
                F
              </span>
            </div>
            <span className="font-semibold text-foreground">Fables</span>
          </Link>
        )}
        {collapsed && (
          <div className="mx-auto h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">F</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className={cn(
            "rounded-lg p-2 text-foreground-muted hover:bg-secondary hover:text-foreground transition-colors",
            collapsed && "absolute right-2",
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Create Button */}
      {!collapsed && (
        <div className="p-4">
          <Button className="w-full" icon={<Plus className="h-4 w-4" />}>
            Create
          </Button>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-2">
        {mainNavItems.map((item) => {
          // For Home (/app), only exact match
          // For others, use startsWith but exclude when it's a subset of another route
          const isHome = item.href === "/app";
          const isActive = isHome
            ? pathname === "/app"
            : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-muted text-primary"
                  : "text-foreground-muted hover:bg-secondary hover:text-foreground",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer Navigation */}
      <div className="border-t border-border">
        {!collapsed && (
          <button
            onClick={() => setFooterExpanded(!footerExpanded)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm text-foreground-muted hover:text-foreground transition-colors"
          >
            <span>Resources</span>
            {footerExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}

        <nav
          className={cn(
            "space-y-1 px-2 pb-2 transition-all duration-200",
            footerExpanded || collapsed
              ? "max-h-96 opacity-100"
              : "max-h-0 opacity-0 overflow-hidden",
          )}
        >
          {footerNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground-muted hover:bg-secondary hover:text-foreground transition-colors",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http") ? "noopener noreferrer" : undefined
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
      </div>

      {/* User Section */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-lg transition-colors hover:bg-secondary flex-1",
              collapsed && "justify-center",
            )}
          >
            <Avatar size="sm" src={null} alt="User" className="shrink-0" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  Dev User
                </p>
                <p className="text-xs text-foreground-muted">Dev Mode</p>
              </div>
            )}
          </Link>
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-foreground-muted hover:bg-secondary hover:text-foreground transition-colors"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
