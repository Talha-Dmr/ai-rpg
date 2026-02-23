"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { GMMessage } from "./gm-message";
import { UserMessage } from "./user-message";
import { DiceRoll } from "./dice-roll";
import { ChatInput } from "./chat-input";
import { ChevronUp, Loader2 } from "lucide-react";

interface ChatInterfaceProps {
  campaignId: string;
}

// Mock messages for demo
const mockMessages = [
  {
    id: "1",
    type: "gm" as const,
    content:
      "Welcome to the realm of Eldoria. You find yourselves at the entrance of an ancient dungeon, its stone doors covered in mysterious runes that seem to glow faintly in the dim light.",
    thoughts:
      "The party has just arrived. I should set the scene and give them options for how to proceed.",
  },
  {
    id: "2",
    type: "user" as const,
    content: "I examine the runes on the door. Do I recognize any of them?",
  },
  {
    id: "3",
    type: "gm" as const,
    content:
      "Make an Arcana check to see if you can decipher the ancient script.",
  },
  {
    id: "4",
    type: "dice" as const,
    dice: "d20",
    result: 18,
    modifier: 5,
    total: 23,
    rollType: "Arcana Check",
  },
  {
    id: "5",
    type: "gm" as const,
    content:
      "Excellent roll! The runes are written in Ancient Dwarvish, a language you're quite familiar with. They speak of a great treasure hidden within, but also warn of a guardian that 'never sleeps, never hungers, yet consumes all who enter unworthy.'",
    thoughts:
      "The player got a high roll, so they deserve good information. The warning hints at a construct or undead guardian.",
  },
  {
    id: "6",
    type: "user" as const,
    content:
      "I tell the party what I've learned. 'There's treasure inside, but also some kind of guardian. We should proceed with caution.'",
  },
  {
    id: "7",
    type: "gm" as const,
    content:
      "Elara nods thoughtfully, her hand resting on her spellbook. 'A guardian that never sleeps... likely a construct or perhaps a wraith. I'll prepare a spell that might help us.'\n\nGrimjaw grins and readies his greataxe. 'Whatever it is, we'll cleave it in two!'\n\nWhat would you like to do?",
    thoughts:
      "NPC reactions help bring the world to life. Now I'm giving the player agency to decide their next move.",
  },
];

export function ChatInterface({ campaignId }: ChatInterfaceProps) {
  const [messages, setMessages] = React.useState(mockMessages);
  const [isLoading, setIsLoading] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = React.useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  React.useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSendMessage = async (content: string) => {
    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      type: "user" as const,
      content,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate GM response
    setTimeout(() => {
      const gmMessage = {
        id: (Date.now() + 1).toString(),
        type: "gm" as const,
        content: "The GM is thinking about your action...",
        thoughts: "Processing the player's input...",
      };
      setMessages((prev) => [...prev, gmMessage]);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Load Previous Button */}
      <div className="flex justify-center py-2">
        <Button
          variant="ghost"
          size="sm"
          icon={<ChevronUp className="h-4 w-4" />}
          className="text-foreground-muted"
        >
          Load Previous Messages
        </Button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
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
                  dice={message.dice}
                  result={message.result}
                  modifier={message.modifier}
                  total={message.total}
                  rollType={message.rollType}
                />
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
      <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
    </div>
  );
}
