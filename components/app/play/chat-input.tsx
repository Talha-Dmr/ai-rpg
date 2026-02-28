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
import {
  type DiceRollRequest,
  type RollType,
  type RollMode,
} from "@/lib/api-client";

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  onRollDice?: (request: DiceRollRequest) => void;
  isLoading?: boolean;
  className?: string;
}

type InputMode = "talk" | "narrate" | "ooc";

// Parse /roll commands from text
function parseRollCommand(text: string): {
  isRoll: boolean;
  request?: DiceRollRequest;
  remaining?: string;
} {
  const rollPattern = /^\/roll\s+(.+?)(?:\s+(.*))?$/i;
  const match = text.match(rollPattern);

  if (!match) {
    return { isRoll: false };
  }

  const rollSpec = match[1].toLowerCase();
  const description = match[2] || "";

  // Check for advantage/disadvantage
  let mode: RollMode = "normal";
  let cleanSpec = rollSpec;

  if (rollSpec.includes("adv") || rollSpec.includes("advantage")) {
    mode = "advantage";
    cleanSpec = rollSpec.replace(/\s*(adv|advantage)\s*/gi, "").trim();
  } else if (rollSpec.includes("dis") || rollSpec.includes("disadvantage")) {
    mode = "disadvantage";
    cleanSpec = rollSpec.replace(/\s*(dis|disadvantage)\s*/gi, "").trim();
  }

  // Parse dice notation or roll type
  const dicePattern = /^(\d+)?d(\d+)([+-]\d+)?$/;
  const diceMatch = cleanSpec.match(dicePattern);

  if (diceMatch) {
    // Custom dice notation
    return {
      isRoll: true,
      request: {
        dice_notation: cleanSpec,
        mode,
        description,
      },
    };
  }

  // Check for roll types
  const rollTypes: Record<string, { type: RollType; notation?: string }> = {
    attack: { type: "attack" },
    hit: { type: "attack" },
    skill: { type: "skill_check" },
    check: { type: "skill_check" },
    save: { type: "saving_throw" },
    saving: { type: "saving_throw" },
    damage: { type: "damage" },
    dmg: { type: "damage" },
  };

  for (const [key, config] of Object.entries(rollTypes)) {
    if (cleanSpec.includes(key)) {
      // Extract modifier if present
      const modMatch = cleanSpec.match(/([+-]\d+)/);
      const modifier = modMatch ? parseInt(modMatch[1]) : 0;

      return {
        isRoll: true,
        request: {
          roll_type: config.type,
          mode,
          modifier,
          description,
        },
      };
    }
  }

  // Default: d20 roll with modifier if specified
  const modMatch = cleanSpec.match(/^([+-]?\d+)?$/);
  if (modMatch) {
    return {
      isRoll: true,
      request: {
        roll_type: "custom",
        mode,
        modifier: modMatch[1] ? parseInt(modMatch[1]) : 0,
        description,
      },
    };
  }

  return { isRoll: false };
}

export function ChatInput({
  onSendMessage,
  onRollDice,
  isLoading,
  className,
}: ChatInputProps) {
  const [message, setMessage] = React.useState("");
  const [mode, setMode] = React.useState<InputMode>("talk");
  const [isRecording, setIsRecording] = React.useState(false);
  const [showRollMenu, setShowRollMenu] = React.useState(false);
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

    // Check for /roll command
    const parsed = parseRollCommand(message.trim());
    if (parsed.isRoll && parsed.request && onRollDice) {
      onRollDice(parsed.request);
    } else {
      onSendMessage(message.trim());
    }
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
  };

  const handleQuickRoll = (rollType: RollType, mode: RollMode = "normal") => {
    if (onRollDice) {
      onRollDice({
        roll_type: rollType,
        mode,
        description: `Quick ${rollType.replace("_", " ")} roll`,
      });
    }
    setShowRollMenu(false);
  };

  const rollMenuItems = [
    { label: "d20 (Attack)", type: "attack" as RollType },
    { label: "d20 (Skill)", type: "skill_check" as RollType },
    { label: "d20 (Save)", type: "saving_throw" as RollType },
    { label: "2d6", type: "custom" as RollType, notation: "2d6" },
    { label: "1d8", type: "custom" as RollType, notation: "1d8" },
  ];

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
            placeholder={`${modeConfig[mode].description}... (try /roll d20+5)`}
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
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowRollMenu(!showRollMenu)}
                className={cn(
                  "rounded p-1.5 transition-colors",
                  showRollMenu
                    ? "text-primary bg-primary/10"
                    : "text-foreground-subtle hover:text-foreground hover:bg-secondary",
                )}
                title="Roll Dice"
              >
                <Dices className="h-4 w-4" />
              </button>

              {/* Roll Menu Dropdown */}
              {showRollMenu && (
                <div className="absolute bottom-full right-0 mb-1 w-40 rounded-lg border border-border bg-surface shadow-lg py-1 z-10">
                  {rollMenuItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.notation) {
                          onRollDice?.({
                            dice_notation: item.notation,
                            description: item.label,
                          });
                        } else {
                          handleQuickRoll(item.type);
                        }
                      }}
                      className="w-full px-3 py-1.5 text-left text-sm hover:bg-secondary transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                  <div className="border-t border-border my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setMessage("/roll d20 ");
                      setShowRollMenu(false);
                      inputRef.current?.focus();
                    }}
                    className="w-full px-3 py-1.5 text-left text-sm text-foreground-muted hover:bg-secondary transition-colors"
                  >
                    Custom roll...
                  </button>
                </div>
              )}
            </div>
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
        {modeConfig[mode].description}. Use{" "}
        <code className="bg-secondary px-1 rounded">/roll d20+5</code> for dice.
      </p>
    </div>
  );
}
