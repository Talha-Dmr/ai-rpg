import { DashboardCarousel } from "@/components/app/dashboard/dashboard-carousel";
import { AnnouncementBanner } from "@/components/app/dashboard/announcement-banner";
import { CampaignCard } from "@/components/app/dashboard/campaign-card";
import { WorldCard } from "@/components/app/dashboard/world-card";

// Mock data for demonstration
const announcements = [
  {
    type: "contest" as const,
    title: "World Building Contest",
    description: "Create a fantasy world and win 500 credits!",
    href: "/app/contests/world-building",
  },
  {
    type: "feature" as const,
    title: "New: Image Studio 2.0",
    description: "Generate stunning character portraits with AI",
    href: "/app/image-studio",
  },
  {
    type: "promo" as const,
    title: "Refer a Friend",
    description: "Get 50 bonus credits for each friend who joins",
    href: "/app/referrals",
  },
];

const campaigns = [
  {
    id: "1",
    title: "Shadows of Eldoria",
    worldName: "Eldoria",
    worldBadge: "E",
    characterName: "Thorin Ironforge",
    lastPlayed: "2 hours ago",
  },
  {
    id: "2",
    title: "Space Frontier",
    worldName: "Nebula Station",
    worldBadge: "N",
    characterName: "Captain Nova",
    lastPlayed: "Yesterday",
  },
  {
    id: "3",
    title: "The Lost Kingdom",
    worldName: "Aethoria",
    worldBadge: "A",
    isSetup: true,
    lastPlayed: "3 days ago",
  },
];

const featuredWorlds = [
  {
    id: "1",
    title: "Eldoria - Realm of Magic",
    description:
      "A vast fantasy world filled with ancient magic and mythical creatures.",
    theme: "Fantasy",
    creator: { name: "WorldBuilder", avatar: null },
    metrics: { plays: 15420, likes: 3420, clones: 856 },
    isFeatured: true,
  },
  {
    id: "2",
    title: "Cyberpunk Neon City",
    description:
      "Dystopian future where corporations rule and hackers fight back.",
    theme: "Cyberpunk",
    creator: { name: "NeonDreamer", avatar: null },
    metrics: { plays: 8750, likes: 2100, clones: 423 },
  },
  {
    id: "3",
    title: "Odrun Fell",
    description:
      "A dark fantasy realm where ancient evils stir beneath the mountains.",
    theme: "Dark Fantasy",
    creator: { name: "DarkLord", avatar: null },
    metrics: { plays: 12300, likes: 2890, clones: 654 },
  },
];

const spotlightCreators = [
  {
    id: "1",
    title: "Dragonlance Chronicles",
    description: "Classic high fantasy adventure in the world of Krynn.",
    theme: "High Fantasy",
    creator: { name: "MargaretWeiss", avatar: null },
    metrics: { plays: 45000, likes: 12000, clones: 2100 },
    isFeatured: true,
  },
  {
    id: "2",
    title: "The Elder Scrolls",
    description: "Explore the vast continent of Tamriel.",
    theme: "Epic Fantasy",
    creator: { name: "BethesdaFan", avatar: null },
    metrics: { plays: 38000, likes: 9500, clones: 1800 },
    isFeatured: true,
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen pb-8">
      {/* Page Header */}
      <div className="px-6 pt-6">
        <h1 className="text-2xl font-bold text-foreground">Welcome back!</h1>
        <p className="text-foreground-muted mt-1">
          Continue your adventures or discover new worlds
        </p>
      </div>

      {/* Announcements */}
      <DashboardCarousel title="Announcements" itemWidth="lg">
        {announcements.map((announcement, index) => (
          <AnnouncementBanner key={index} {...announcement} />
        ))}
      </DashboardCarousel>

      {/* Recent Campaigns */}
      <DashboardCarousel
        title="Your Campaigns"
        subtitle="Continue where you left off"
        itemWidth="md"
      >
        {campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} {...campaign} />
        ))}
      </DashboardCarousel>

      {/* Creator Spotlight */}
      <DashboardCarousel
        title="Creator Spotlight"
        subtitle="Featured worlds from top creators"
        itemWidth="md"
      >
        {spotlightCreators.map((world) => (
          <WorldCard key={world.id} {...world} />
        ))}
      </DashboardCarousel>

      {/* Featured Worlds */}
      <DashboardCarousel
        title="Featured Worlds"
        subtitle="Discover amazing worlds to play"
        itemWidth="md"
      >
        {featuredWorlds.map((world) => (
          <WorldCard key={world.id} {...world} />
        ))}
      </DashboardCarousel>
    </div>
  );
}
