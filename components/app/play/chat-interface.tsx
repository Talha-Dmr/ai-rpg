"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { GMMessage } from "./gm-message";
import { UserMessage } from "./user-message";
import { DiceRoll } from "./dice-roll";
import { ChatInput } from "./chat-input";
import { ChevronUp, Loader2 } from "lucide-react";
import { api, type Event, type DiceRollRequest } from "@/lib/api-client";

interface ChatInterfaceProps {
  campaignId: string;
}

// Message type for the UI
interface Message {
  id: string;
  type: "gm" | "user" | "dice" | "system";
  content: string;
  // GM-specific
  thoughts?: string;
  // Dice-specific
  dice?: string;
  result?: number;
  modifier?: number;
  total?: number;
  rollType?: string;
  isCriticalHit?: boolean;
  isCriticalMiss?: boolean;
}

function eventToMessage(event: Event): Message {
  return {
    id: event.id,
    type:
      event.type === "gm_response"
        ? "gm"
        : event.type === "dice_roll"
          ? "dice"
          : event.type === "system"
            ? "system"
            : "user",
    content: event.content,
    // Extract dice roll data from metadata if present
    ...(event.type === "dice_roll" &&
      event.metadata && {
        dice: event.metadata.dice_notation as string,
        result: (event.metadata.rolls as number[])?.[0] ?? 0,
        modifier: event.metadata.modifier as number,
        total: event.metadata.total as number,
        rollType: event.metadata.roll_type as string,
        isCriticalHit: event.metadata.is_critical_hit as boolean,
        isCriticalMiss: event.metadata.is_critical_miss as boolean,
      }),
  };
}

export function ChatInterface({ campaignId }: ChatInterfaceProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = React.useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Load initial events
  React.useEffect(() => {
    const loadEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const events = await api.listEvents(campaignId, { limit: 50 });
        // Reverse to get chronological order (API returns newest first)
        const sortedEvents = [...events].reverse();
        setMessages(sortedEvents.map(eventToMessage));
        setHasMore(events.length === 50);
      } catch (err) {
        console.error("Failed to load events:", err);
        setError("Failed to load chat history. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    if (campaignId) {
      loadEvents();
    }
  }, [campaignId]);

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore || messages.length === 0) return;

    try {
      setIsLoadingMore(true);
      // Get the oldest message's timestamp for pagination
      const oldestMessage = messages[0];
      const beforeTime = oldestMessage?.id; // We'd need created_at here, but for now use ID

      const events = await api.listEvents(campaignId, {
        limit: 50,
        before: beforeTime,
      });

      if (events.length > 0) {
        const sortedEvents = [...events].reverse();
        const newMessages = sortedEvents.map(eventToMessage);
        setMessages((prev) => [...newMessages, ...prev]);
        setHasMore(events.length === 50);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to load more events:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    // Optimistically add user message
    const tempUserMessage: Message = {
      id: `temp-${Date.now()}`,
      type: "user",
      content,
    };
    setMessages((prev) => [...prev, tempUserMessage]);
    setIsLoading(true);
    setError(null);

    try {
      // Send to API and get GM response
      const result = await api.createEvent(campaignId, {
        content,
        type: "user_action",
      });

      // Replace temp message with real one and add GM response
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tempUserMessage.id);
        const userMessage = eventToMessage(result.user_event);
        const updated = [...filtered, userMessage];

        if (result.gm_event) {
          updated.push(eventToMessage(result.gm_event));
        }

        return updated;
      });
    } catch (err) {
      console.error("Failed to send message:", err);
      // Remove temp message on error
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMessage.id));
      setError("Failed to send message. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRollDice = async (request: DiceRollRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.rollDice(campaignId, request);

      // Add roll event and GM response to messages
      setMessages((prev) => {
        const updated = [...prev];
        updated.push(eventToMessage(result.roll_event));

        if (result.gm_event) {
          updated.push(eventToMessage(result.gm_event));
        }

        return updated;
      });
    } catch (err) {
      console.error("Failed to roll dice:", err);
      setError("Failed to roll dice. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-2 text-foreground-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading chat history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Load Previous Button */}
      {hasMore && messages.length > 0 && (
        <div className="flex justify-center py-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronUp className="h-4 w-4" />}
            className="text-foreground-muted"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Loading..." : "Load Previous Messages"}
          </Button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mx-4 mb-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-8 text-foreground-muted">
            <p className="text-sm">No messages yet.</p>
            <p className="text-xs mt-1">
              Start the adventure by sending a message below!
            </p>
          </div>
        )}

        {messages.map((message) => {
          switch (message.type) {
            case "gm":
              return (
                <GMMessage
                  key={message.id}
                  content={message.content}
                  thoughts={message.thoughts}
                />
              );
            case "user":
              return <UserMessage key={message.id} content={message.content} />;
            case "dice":
              return (
                <DiceRoll
                  key={message.id}
                  dice={message.dice || "d20"}
                  result={message.result || 0}
                  modifier={message.modifier}
                  total={message.total ?? message.result ?? 0}
                  rollType={message.rollType}
                  isCriticalHit={message.isCriticalHit}
                  isCriticalMiss={message.isCriticalMiss}
                />
              );
            case "system":
              return (
                <div
                  key={message.id}
                  className="text-center text-sm text-foreground-muted py-2"
                >
                  {message.content}
                </div>
              );
            default:
              return null;
          }
        })}

        {isLoading && (
          <div className="flex items-center gap-2 text-foreground-muted py-4">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Franz is thinking...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        onRollDice={handleRollDice}
        isLoading={isLoading}
      />
    </div>
  );
}
