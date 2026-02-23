"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Eye, EyeOff, Copy, Volume2 } from "lucide-react";

interface GMMessageProps {
  content: string;
  thoughts?: string;
  className?: string;
}

export function GMMessage({ content, thoughts, className }: GMMessageProps) {
  const [showThoughts, setShowThoughts] = React.useState(false);

  return (
    <div className={cn("flex gap-3", className)}>
      {/* GM Avatar */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
        F
      </div>

      {/* Message Content */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            Franz (GM)
          </span>
          {thoughts && (
            <Badge
              variant="secondary"
              className="cursor-pointer text-xs"
              onClick={() => setShowThoughts(!showThoughts)}
            >
              {showThoughts ? (
                <EyeOff className="h-3 w-3 mr-1" />
              ) : (
                <Eye className="h-3 w-3 mr-1" />
              )}
              Thoughts
            </Badge>
          )}
        </div>

        {/* Thoughts Section */}
        {thoughts && showThoughts && (
          <Card
            variant="bordered"
            padding="sm"
            className="bg-accent-muted border-accent/30"
          >
            <div className="flex items-start gap-2">
              <Brain className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <p className="text-sm text-accent-foreground italic">
                {thoughts}
              </p>
            </div>
          </Card>
        )}

        {/* Main Content */}
        <Card variant="bordered" padding="md" className="bg-surface-elevated">
          <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {content}
          </p>

          {/* Message Actions */}
          <div className="flex items-center gap-2 mt-3 pt-2 border-t border-border">
            <button className="text-xs text-foreground-subtle hover:text-foreground flex items-center gap-1">
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button className="text-xs text-foreground-subtle hover:text-foreground flex items-center gap-1">
              <Volume2 className="h-3 w-3" />
              Read Aloud
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
