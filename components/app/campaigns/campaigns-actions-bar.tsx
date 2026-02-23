"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, Link2 } from "lucide-react";

interface CampaignsActionsBarProps {
  selectedCount?: number;
  onDeleteSelected?: () => void;
  onJoinCampaign?: () => void;
  onCreateNew?: () => void;
  className?: string;
}

export function CampaignsActionsBar({
  selectedCount = 0,
  onDeleteSelected,
  onJoinCampaign,
  onCreateNew,
  className,
}: CampaignsActionsBarProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Bulk Actions */}
      {selectedCount > 0 && (
        <Button
          variant="outline"
          size="sm"
          icon={<Trash2 className="h-4 w-4" />}
          onClick={onDeleteSelected}
          className="text-error hover:text-error"
        >
          Delete ({selectedCount})
        </Button>
      )}

      <div className="flex-1" />

      {/* Primary Actions */}
      <Button
        variant="outline"
        size="sm"
        icon={<Link2 className="h-4 w-4" />}
        onClick={onJoinCampaign}
      >
        Join Campaign
      </Button>

      <Button
        size="sm"
        icon={<Plus className="h-4 w-4" />}
        onClick={onCreateNew}
      >
        Create New
      </Button>
    </div>
  );
}
