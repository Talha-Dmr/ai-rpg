"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Heart,
  Play,
  Copy,
  Users,
  MapPin,
  Scroll,
  BookOpen,
  AlertCircle,
  PlayCircle,
} from "lucide-react";
import { useWorld, useWorldContent } from "@/hooks/use-api";

export default function WorldDetailPage() {
  const params = useParams();
  const router = useRouter();
  const worldId = params.id as string;

  const { world, loading, error } = useWorld(worldId);
  const { content, loading: contentLoading } = useWorldContent(worldId);

  const [activeTab, setActiveTab] = React.useState("overview");

  if (loading) {
    return <WorldDetailSkeleton />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-foreground mb-2">
            Failed to load world
          </h1>
          <p className="text-foreground-muted mb-4">{error}</p>
          <Button onClick={() => router.push("/discover")}>
            Back to Discover
          </Button>
        </div>
      </div>
    );
  }

  if (!world) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-foreground mb-2">
            World not found
          </h1>
          <Button onClick={() => router.push("/discover")}>
            Back to Discover
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-8">
      {/* Hero Section */}
      <div className="relative h-64 md:h-80 bg-secondary overflow-hidden">
        {world.image ? (
          <img
            src={world.image}
            alt={world.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary">
            <span className="text-6xl opacity-30">World</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        {/* Back button */}
        <Link
          href="/discover"
          className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-black/50 backdrop-blur-sm text-white hover:bg-black/70 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {/* Theme badge */}
        {world.theme && (
          <Badge
            variant="secondary"
            className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm border-0"
          >
            {world.theme}
          </Badge>
        )}

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            {world.name}
          </h1>
          {world.creator && (
            <div className="flex items-center gap-2">
              <Avatar
                size="sm"
                src={world.creator.avatar}
                alt={world.creator.name}
              />
              <span className="text-foreground-muted">
                by {world.creator.name}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Metrics bar */}
      <div className="border-b border-border bg-surface px-6 py-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-foreground-muted">
            <Play className="h-4 w-4" />
            <span>{world.metrics.plays.toLocaleString()} plays</span>
          </div>
          <div className="flex items-center gap-2 text-foreground-muted">
            <Heart className="h-4 w-4" />
            <span>{world.metrics.likes.toLocaleString()} likes</span>
          </div>
          <div className="flex items-center gap-2 text-foreground-muted">
            <Copy className="h-4 w-4" />
            <span>{world.metrics.clones.toLocaleString()} clones</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-6 py-4 flex flex-wrap gap-3">
        <Button icon={<PlayCircle className="h-4 w-4" />}>
          Create Campaign
        </Button>
        <Button variant="outline" icon={<Copy className="h-4 w-4" />}>
          Clone World
        </Button>
        <Button variant="outline" icon={<Heart className="h-4 w-4" />}>
          Like
        </Button>
      </div>

      {/* Content tabs */}
      <div className="px-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="characters">
              <Users className="h-4 w-4 mr-2" />
              Characters
            </TabsTrigger>
            <TabsTrigger value="quests">
              <Scroll className="h-4 w-4 mr-2" />
              Quests
            </TabsTrigger>
            <TabsTrigger value="areas">
              <MapPin className="h-4 w-4 mr-2" />
              Areas
            </TabsTrigger>
            <TabsTrigger value="lore">
              <BookOpen className="h-4 w-4 mr-2" />
              Lore
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="space-y-6">
              {/* Description */}
              <Card className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-3">
                  Description
                </h2>
                <p className="text-foreground-muted whitespace-pre-wrap">
                  {world.description || "No description provided."}
                </p>
              </Card>

              {/* Author's Note */}
              {world.authors_note && (
                <Card className="p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-3">
                    Author&apos;s Note
                  </h2>
                  <p className="text-foreground-muted whitespace-pre-wrap">
                    {world.authors_note}
                  </p>
                </Card>
              )}

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {contentLoading ? (
                      <Skeleton className="h-8 w-8 mx-auto" />
                    ) : (
                      (content?.characters.length ?? 0)
                    )}
                  </div>
                  <div className="text-sm text-foreground-muted">
                    Characters
                  </div>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {contentLoading ? (
                      <Skeleton className="h-8 w-8 mx-auto" />
                    ) : (
                      (content?.quests.length ?? 0)
                    )}
                  </div>
                  <div className="text-sm text-foreground-muted">Quests</div>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {contentLoading ? (
                      <Skeleton className="h-8 w-8 mx-auto" />
                    ) : (
                      (content?.areas.length ?? 0)
                    )}
                  </div>
                  <div className="text-sm text-foreground-muted">Areas</div>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {contentLoading ? (
                      <Skeleton className="h-8 w-8 mx-auto" />
                    ) : (
                      (content?.lore.length ?? 0)
                    )}
                  </div>
                  <div className="text-sm text-foreground-muted">Lore</div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="characters" className="mt-6">
            {contentLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            ) : content?.characters && content.characters.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {content.characters.map((character) => (
                  <Card key={character.id} className="p-4" hover>
                    <div className="flex items-start gap-4">
                      <Avatar
                        size="lg"
                        src={character.image}
                        alt={character.name}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground">
                          {character.name}
                        </h3>
                        <p className="text-sm text-foreground-muted">
                          {character.race} {character.character_class} (Lvl{" "}
                          {character.level})
                        </p>
                        {character.brief_description && (
                          <p className="text-sm text-foreground-subtle mt-2 line-clamp-2">
                            {character.brief_description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-foreground-subtle mx-auto mb-4" />
                <p className="text-foreground-muted">
                  No characters in this world
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="quests" className="mt-6">
            {contentLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
              </div>
            ) : content?.quests && content.quests.length > 0 ? (
              <div className="space-y-4">
                {content.quests.map((quest) => (
                  <Card key={quest.id} className="p-4" hover>
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                          quest.is_main
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-foreground"
                        }`}
                      >
                        <Scroll className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">
                            {quest.name}
                          </h3>
                          {quest.is_main && (
                            <Badge variant="secondary">Main Quest</Badge>
                          )}
                        </div>
                        {quest.description && (
                          <p className="text-sm text-foreground-muted mt-1">
                            {quest.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Scroll className="h-12 w-12 text-foreground-subtle mx-auto mb-4" />
                <p className="text-foreground-muted">No quests in this world</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="areas" className="mt-6">
            {contentLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-40 rounded-xl" />
                ))}
              </div>
            ) : content?.areas && content.areas.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {content.areas.map((area) => (
                  <Card key={area.id} padding="none" hover>
                    <div className="relative h-32 bg-secondary">
                      {area.image ? (
                        <img
                          src={area.image}
                          alt={area.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MapPin className="h-8 w-8 text-foreground-subtle" />
                        </div>
                      )}
                      {area.type && (
                        <Badge
                          variant="secondary"
                          className="absolute top-2 left-2"
                        >
                          {area.type}
                        </Badge>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground">
                        {area.name}
                      </h3>
                      {area.description && (
                        <p className="text-sm text-foreground-muted mt-1 line-clamp-2">
                          {area.description}
                        </p>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <MapPin className="h-12 w-12 text-foreground-subtle mx-auto mb-4" />
                <p className="text-foreground-muted">No areas in this world</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="lore" className="mt-6">
            {contentLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            ) : content?.lore && content.lore.length > 0 ? (
              <div className="space-y-4">
                {content.lore.map((lore) => (
                  <Card key={lore.id} className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">
                            {lore.name}
                          </h3>
                          {lore.category && (
                            <Badge variant="outline">{lore.category}</Badge>
                          )}
                        </div>
                        {lore.content && (
                          <p className="text-sm text-foreground-muted mt-2 whitespace-pre-wrap">
                            {lore.content}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-foreground-subtle mx-auto mb-4" />
                <p className="text-foreground-muted">No lore in this world</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function WorldDetailSkeleton() {
  return (
    <div className="min-h-screen pb-8">
      {/* Hero skeleton */}
      <div className="relative h-64 md:h-80 bg-secondary">
        <Skeleton className="absolute inset-0" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-6 w-32" />
        </div>
      </div>

      {/* Metrics bar skeleton */}
      <div className="border-b border-border bg-surface px-6 py-4">
        <div className="flex items-center gap-6">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-24" />
        </div>
      </div>

      {/* Content skeleton */}
      <div className="px-6 py-6">
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}
