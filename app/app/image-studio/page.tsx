"use client";

import * as React from "react";
import { GenerationForm } from "@/components/app/image-studio/generation-form";
import { RecentGenerations } from "@/components/app/image-studio/recent-generations";
import { Coins } from "lucide-react";

export default function ImageStudioPage() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [credits, setCredits] = React.useState(5);

  const handleGenerate = async (params: {
    prompt: string;
    type: string;
    model: string;
    aspectRatio: string;
  }) => {
    setIsGenerating(true);
    console.log("Generating image:", params);

    // Simulate generation
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // Deduct credits if not free model
    if (!params.model.includes("sana")) {
      setCredits((prev) => Math.max(0, prev - 1));
    }

    setIsGenerating(false);
  };

  const handleSelectImage = (image: { id: string; prompt: string }) => {
    console.log("Selected image:", image);
  };

  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Image Studio</h1>
            <p className="text-foreground-muted mt-1">
              Create stunning images with AI
            </p>
          </div>

          {/* Credits Display */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary">
            <Coins className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">
              {credits}
            </span>
            <span className="text-sm text-foreground-muted">credits</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Generation Form */}
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-surface p-6">
              <GenerationForm
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
              />
            </div>

            {/* Preview Area */}
            {isGenerating && (
              <div className="rounded-xl border border-border bg-surface p-6">
                <div className="aspect-square rounded-lg bg-secondary animate-pulse flex items-center justify-center">
                  <p className="text-foreground-muted text-sm">
                    Generating your image...
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Recent Generations */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <RecentGenerations onSelect={handleSelectImage} />
          </div>
        </div>
      </div>
    </div>
  );
}
