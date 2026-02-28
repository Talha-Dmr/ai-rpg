"use client";

import * as React from "react";
import { GenerationForm } from "@/components/app/image-studio/generation-form";
import { RecentGenerations } from "@/components/app/image-studio/recent-generations";
import { Coins, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import {
  useGeneratedImages,
  useUserCredits,
  useImageGeneration,
} from "@/hooks/use-api";
import type { ImageGenerationMode, ImageSize } from "@/lib/api-client";

export default function ImageStudioPage() {
  const {
    images,
    loading: imagesLoading,
    refetch: refetchImages,
  } = useGeneratedImages();
  const {
    credits,
    loading: creditsLoading,
    refetch: refetchCredits,
  } = useUserCredits();
  const {
    isGenerating,
    lastGenerated,
    error: generationError,
    generateImage,
  } = useImageGeneration();

  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  const handleGenerate = async (params: {
    prompt: string;
    type: ImageGenerationMode;
    aspectRatio: ImageSize;
  }) => {
    setSuccessMessage(null);

    try {
      const result = await generateImage({
        request_id: `gen-${Date.now()}`,
        mode: params.type,
        prompt: params.prompt,
        size_id: params.aspectRatio,
      });

      setSuccessMessage(
        `Image generated successfully! ${result.credits_remaining} credits remaining.`,
      );

      // Refresh the images list and credits
      refetchImages();
      refetchCredits();
    } catch (error) {
      console.error("Generation failed:", error);
    }
  };

  const handleSelectImage = (image: { id: string; prompt: string }) => {
    console.log("Selected image:", image);
  };

  const handleDeleteImage = async (id: string) => {
    try {
      const api = (await import("@/lib/api-client")).api;
      await api.deleteGeneratedImage(id);
      refetchImages();
    } catch (error) {
      console.error("Failed to delete image:", error);
    }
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
            {creditsLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span className="text-sm font-medium text-foreground">
                  {credits?.balance ?? 0}
                </span>
                <span className="text-sm text-foreground-muted">credits</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {generationError && (
        <div className="px-6 mb-4">
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{generationError}</span>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="px-6 mb-4">
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-500">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm">{successMessage}</span>
          </div>
        </div>
      )}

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
                  <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
                    <p className="text-foreground-muted text-sm">
                      Generating your image...
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Last Generated Preview */}
            {lastGenerated && !isGenerating && (
              <div className="rounded-xl border border-border bg-surface p-6">
                <h3 className="text-sm font-medium text-foreground mb-3">
                  Last Generated
                </h3>
                <div className="aspect-square rounded-lg bg-secondary overflow-hidden">
                  <img
                    src={lastGenerated.image.url}
                    alt={lastGenerated.image.prompt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-foreground-muted mt-2 line-clamp-2">
                  {lastGenerated.image.prompt}
                </p>
              </div>
            )}
          </div>

          {/* Recent Generations */}
          <div className="rounded-xl border border-border bg-surface p-6">
            <RecentGenerations
              images={images.map((img) => ({
                id: img.id,
                url: img.url,
                prompt: img.prompt,
                model: img.model || "gemini",
                type: img.mode,
                createdAt: img.created_at,
              }))}
              loading={imagesLoading}
              onSelect={handleSelectImage}
              onDelete={handleDeleteImage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
