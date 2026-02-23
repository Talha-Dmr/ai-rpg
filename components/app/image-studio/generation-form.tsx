"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  RefreshCw,
  Loader2,
  ImageIcon,
  Layers2,
  Eraser,
} from "lucide-react";

type GenerationType =
  | "text-to-image"
  | "image-to-image"
  | "combine"
  | "remove-bg";
type AspectRatio = "1:1" | "4:3" | "3:4" | "16:9" | "9:16";

interface GenerationFormProps {
  onGenerate?: (params: {
    prompt: string;
    type: GenerationType;
    model: string;
    aspectRatio: AspectRatio;
  }) => void;
  isGenerating?: boolean;
  className?: string;
}

const models = [
  { id: "sana", name: "Sana (Free)", isFree: true },
  { id: "flux-dev", name: "FLUX Dev", isFree: false },
  { id: "flux-pro", name: "FLUX Pro", isFree: false },
  { id: "dalle-3", name: "DALL-E 3", isFree: false },
];

const aspectRatios: {
  id: AspectRatio;
  label: string;
  width: number;
  height: number;
}[] = [
  { id: "1:1", label: "Square", width: 1, height: 1 },
  { id: "4:3", label: "4:3", width: 4, height: 3 },
  { id: "3:4", label: "3:4", width: 3, height: 4 },
  { id: "16:9", label: "16:9", width: 16, height: 9 },
  { id: "9:16", label: "9:16", width: 9, height: 16 },
];

const generationTypes: {
  id: GenerationType;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    id: "text-to-image",
    label: "Create",
    icon: Sparkles,
    description: "Generate from text",
  },
  {
    id: "image-to-image",
    label: "Edit",
    icon: ImageIcon,
    description: "Modify an image",
  },
  {
    id: "combine",
    label: "Combine",
    icon: Layers2,
    description: "Merge multiple images",
  },
  {
    id: "remove-bg",
    label: "Remove BG",
    icon: Eraser,
    description: "Remove background",
  },
];

export function GenerationForm({
  onGenerate,
  isGenerating = false,
  className,
}: GenerationFormProps) {
  const [prompt, setPrompt] = React.useState("");
  const [type, setType] = React.useState<GenerationType>("text-to-image");
  const [model, setModel] = React.useState("sana");
  const [aspectRatio, setAspectRatio] = React.useState<AspectRatio>("1:1");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    onGenerate?.({
      prompt: prompt.trim(),
      type,
      model,
      aspectRatio,
    });
  };

  const handleReset = () => {
    setPrompt("");
    setType("text-to-image");
    setModel("sana");
    setAspectRatio("1:1");
  };

  const selectedModel = models.find((m) => m.id === model);
  const selectedType = generationTypes.find((t) => t.id === type);

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-4", className)}>
      {/* Generation Type Tabs */}
      <div className="flex gap-2">
        {generationTypes.map((gt) => {
          const Icon = gt.icon;
          const isActive = type === gt.id;
          return (
            <button
              key={gt.id}
              type="button"
              onClick={() => setType(gt.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {gt.label}
            </button>
          );
        })}
      </div>

      {/* Prompt Input */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Prompt
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the image you want to create..."
          rows={4}
          className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-foreground-subtle focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
        <p className="mt-1 text-xs text-foreground-subtle">
          {selectedType?.description}
        </p>
      </div>

      {/* Model Selection */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Model
        </label>
        <div className="relative">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring appearance-none"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          {selectedModel?.isFree && (
            <Badge
              variant="secondary"
              className="absolute right-8 top-1/2 -translate-y-1/2 text-xs"
            >
              Free
            </Badge>
          )}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Size
        </label>
        <div className="flex gap-2">
          {aspectRatios.map((ar) => {
            const isActive = aspectRatio === ar.id;
            return (
              <button
                key={ar.id}
                type="button"
                onClick={() => setAspectRatio(ar.id)}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground-muted hover:text-foreground",
                )}
              >
                <div
                  className={cn(
                    "border-2 rounded",
                    isActive ? "border-primary-foreground" : "border-current",
                  )}
                  style={{
                    width: `${ar.width * 8}px`,
                    height: `${ar.height * 8}px`,
                  }}
                />
                <span className="text-xs font-medium">{ar.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={isGenerating}
          icon={<RefreshCw className="h-4 w-4" />}
        >
          Reset
        </Button>
        <Button
          type="submit"
          disabled={!prompt.trim() || isGenerating}
          loading={isGenerating}
          className="flex-1"
          icon={!isGenerating ? <Sparkles className="h-4 w-4" /> : undefined}
        >
          {isGenerating
            ? "Generating..."
            : `Generate Image${selectedModel?.isFree ? " (Free)" : ""}`}
        </Button>
      </div>
    </form>
  );
}
