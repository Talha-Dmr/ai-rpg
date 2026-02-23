"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";

interface UserMessageProps {
  content: string;
  characterName?: string;
  characterPortrait?: string;
  className?: string;
}

export function UserMessage({
  content,
  characterName = "Thorin Ironforge",
  characterPortrait,
  className,
}: UserMessageProps) {
  return (
    <div className={cn("flex gap-3 justify-end", className)}>
      {/* Message Content */}
      <div className="flex-1 max-w-[80%] space-y-1">
        <div className="flex items-center gap-2 justify-end">
          <span className="text-sm font-medium text-foreground">
            {characterName}
          </span>
        </div>

        <Card
          variant="bordered"
          padding="md"
          className="bg-primary-muted border-primary/30 ml-auto"
        >
          <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {content}
          </p>
        </Card>
      </div>

      {/* Character Avatar */}
      <Avatar size="sm" src={characterPortrait} alt={characterName} />
    </div>
  );
}
