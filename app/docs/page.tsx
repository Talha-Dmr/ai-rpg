import { Badge } from "@/components/ui/badge";

export default function DocsPage() {
  return (
    <article className="prose prose-zinc dark:prose-invert max-w-none">
      {/* Header */}
      <div className="not-prose mb-8">
        <Badge variant="primary" size="sm">
          Getting Started
        </Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
          Welcome to Fables
        </h1>
        <p className="mt-2 text-lg text-foreground-muted">
          Everything you need to know to start your AI-powered RPG adventures.
        </p>
      </div>

      {/* Content */}
      <h2>What is Fables?</h2>
      <p>
        Fables is an AI-powered tabletop RPG platform that serves as your
        personal Dungeon Master. Create characters, explore infinite worlds, and
        experience dynamic adventures powered by advanced AI. Whether
        you&apos;re a seasoned TTRPG veteran or completely new to tabletop
        gaming, Fables makes it easy to jump right into the action.
      </p>

      <h2>Key Features</h2>
      <ul>
        <li>
          <strong>AI Dungeon Master</strong>: Experience intelligent, adaptive
          storytelling that responds to your choices and creates dynamic
          encounters.
        </li>
        <li>
          <strong>Character Creation</strong>: Build unique characters with deep
          backstories, custom abilities, and rich personalities.
        </li>
        <li>
          <strong>World Building</strong>: Create expansive worlds with custom
          locations, factions, lore, and interconnected storylines.
        </li>
        <li>
          <strong>Dynamic Combat</strong>: Engage in tactical turn-based combat
          with AI-managed enemies and encounter scaling.
        </li>
        <li>
          <strong>AI Art Generation</strong>: Bring your characters and scenes
          to life with stunning AI-generated artwork.
        </li>
      </ul>

      <h2>Getting Started</h2>
      <p>
        To get started with Fables, you&apos;ll need to create an account. You
        can sign up for free and start your first adventure in minutes.
      </p>

      <h3>Quick Start</h3>
      <ol>
        <li>
          <strong>Create an account</strong>: Sign up at fables.gg with your
          email or social account.
        </li>
        <li>
          <strong>Create your character</strong>: Build your adventurer with
          custom race, class, abilities, and backstory.
        </li>
        <li>
          <strong>Choose or create a world</strong>: Select from pre-built
          campaign settings or create your own unique world.
        </li>
        <li>
          <strong>Start your adventure</strong>: Let the AI DM guide you through
          quests, encounters, and epic storylines.
        </li>
        <li>
          <strong>Level up and progress</strong>: Gain experience, find loot,
          and watch your character grow throughout your journey.
        </li>
      </ol>

      <h2>Next Steps</h2>
      <p>Ready to dive deeper? Check out these resources:</p>
      <ul>
        <li>
          <a href="/docs/quick-start">Quick Start Guide</a> - A hands-on
          tutorial
        </li>
        <li>
          <a href="/docs/characters">Character Creation</a> - Build the perfect
          hero
        </li>
        <li>
          <a href="/docs/worlds">World Building</a> - Create your own campaign
          setting
        </li>
      </ul>

      <div className="not-prose mt-8 rounded-lg bg-primary-muted p-6">
        <h3 className="text-lg font-semibold text-primary mb-2">Need Help?</h3>
        <p className="text-foreground-muted text-sm">
          Join our community Discord or reach out to our support team at
          support@fables.gg. We&apos;re here to help!
        </p>
      </div>
    </article>
  );
}
