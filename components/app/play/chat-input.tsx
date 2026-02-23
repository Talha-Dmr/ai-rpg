"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import {
  Sword,
  MessageSquare,
  Mic,
  MicOff,
  Sparkles,
  Dices,
  Image,
  Send,
} from "lucide-react";

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  isLoading?: boolean;
  className?: string;
}

type InputMode = "talk" | "narrate" | "ooc";

export function ChatInput({
  onSendMessage,
  isLoading,
  className,
}: ChatInputProps) {
  const [message, setMessage] = React.useState("");
  const [mode, setMode] = React.useState<InputMode>("talk");
  const [isRecording, setIsRecording] = React.useState(false);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const modeConfig = {
    talk: {
      label: "Talk",
      icon: MessageSquare,
      description: "Speak as your character",
    },
    narrate: {
      label: "Narrate",
      icon: Sparkles,
      description: "Describe actions",
    },
    ooc: { label: "OOC", icon: MessageSquare, description: "Out of character" },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    onSendMessage(message.trim());
    setMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleVoiceToggle = () => {
    setIsRecording(!isRecording);
    // Voice recording logic would go here
  };

  return (
    <div className={cn("border-t border-border bg-surface p-4", className)}>
      {/* Mode Selector */}
      <div className="flex items-center gap-2 mb-3">
        {(
          Object.entries(modeConfig) as [InputMode, typeof modeConfig.talk][]
        ).map(([key, config]) => {
          const isActive = mode === key;
          return (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground-muted hover:text-foreground",
              )}
            >
              <config.icon className="h-3.5 w-3.5" />
              {config.label}
            </button>
          );
        })}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`${modeConfig[mode].description}...`}
            rows={1}
            className={cn(
              "w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 pr-24",
              "text-sm text-foreground placeholder:text-foreground-subtle",
              "focus:outline-none focus:ring-2 focus:ring-ring",
              "min-h-[42px] max-h-32",
            )}
            style={{
              height: "auto",
              minHeight: "42px",
            }}
          />

          {/* Quick Actions */}
          <div className="absolute right-2 bottom-1.5 flex items-center gap-1">
            <button
              type="button"
              className="rounded p-1.5 text-foreground-subtle hover:text-foreground hover:bg-secondary transition-colors"
              title="Roll Dice"
            >
              <Dices className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="rounded p-1.5 text-foreground-subtle hover:text-foreground hover:bg-secondary transition-colors"
              title="Add Image"
            >
              <Image className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="rounded p-1.5 text-foreground-subtle hover:text-foreground hover:bg-secondary transition-colors"
              title="Combat Action"
            >
              <Sword className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Voice Button */}
        <Button
          type="button"
          variant={isRecording ? "primary" : "outline"}
          size="sm"
          onClick={handleVoiceToggle}
          className="shrink-0"
          icon={
            isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )
          }
        />

        {/* Send Button */}
        <Button
          type="submit"
          size="sm"
          disabled={!message.trim() || isLoading}
          className="shrink-0"
          icon={<Send className="h-4 w-4" />}
        >
          Send
        </Button>
      </form>

      {/* Mode Description */}
      <p className="mt-2 text-xs text-foreground-subtle">
        {modeConfig[mode].description}. Press Enter to send, Shift+Enter for new
        line.
      </p>
    </div>
  );
}
