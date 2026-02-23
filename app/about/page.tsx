"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Target, Users, Heart, ArrowRight } from "lucide-react";

// Team members data
const team = [
  {
    name: "Alex Chen",
    role: "CEO & Co-founder",
    bio: "Former game designer at major studios. Passionate about interactive storytelling.",
  },
  {
    name: "Sarah Miller",
    role: "CTO & Co-founder",
    bio: "AI researcher with 10+ years in NLP and machine learning.",
  },
  {
    name: "Marcus Johnson",
    role: "Head of Product",
    bio: "Product leader focused on building tools that spark creativity.",
  },
  {
    name: "Emily Watson",
    role: "Head of Design",
    bio: "Design systems expert with a love for beautiful interfaces.",
  },
  {
    name: "David Park",
    role: "Lead Engineer",
    bio: "Full-stack developer building scalable storytelling infrastructure.",
  },
  {
    name: "Lisa Thompson",
    role: "Community Manager",
    bio: "Connecting creators and fostering a vibrant storytelling community.",
  },
];

// Values data
const values = [
  {
    icon: Sparkles,
    title: "Creativity First",
    description:
      "We believe everyone has a story to tell. Our tools should enhance, not replace, human creativity.",
  },
  {
    icon: Target,
    title: "Accessibility",
    description:
      "Storytelling should be for everyone. We&apos;re committed to making our platform accessible to all.",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "The best stories are shared. We foster a welcoming community where creators support each other.",
  },
  {
    icon: Heart,
    title: "Quality",
    description:
      "We take pride in crafting exceptional experiences. Every feature is built with care and attention to detail.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface">
      {/* Hero */}
      <section className="pt-32 pb-16 sm:pt-40 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
              About Fables
            </h1>
            <p className="mt-6 text-lg text-foreground-muted">
              We&apos;re on a mission to democratize storytelling. Our team is
              passionate about helping everyone create and share amazing
              stories.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Our Mission
            </h2>
            <p className="mt-6 text-lg text-foreground">
              To empower creators worldwide with AI-powered tools that make
              storytelling accessible, engaging, and fun. We believe that
              everyone has a story worth telling, and we&apos;re building the
              platform to help them tell it.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Our Values
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              The principles that guide everything we do.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index} padding="lg" className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-muted">
                  <value.icon
                    className="h-6 w-6 text-primary"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-semibold text-foreground">{value.title}</h3>
                <p className="mt-2 text-sm text-foreground-muted">
                  {value.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Meet the Team
            </h2>
            <p className="mt-4 text-lg text-foreground-muted">
              The people behind Fables who make the magic happen.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <Card key={index} padding="lg" hover>
                <div className="flex items-start gap-4">
                  <Avatar
                    alt={member.name}
                    size="lg"
                    className="bg-gradient-to-br from-primary-muted to-accent-muted"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">
                      {member.name}
                    </h3>
                    <p className="text-sm text-primary">{member.role}</p>
                    <p className="mt-2 text-sm text-foreground-muted">
                      {member.bio}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-primary to-accent px-6 py-16 sm:px-12 sm:py-20 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Join us on our journey
            </h2>
            <p className="mt-4 text-lg text-white/90 max-w-2xl mx-auto">
              We&apos;re always looking for talented people who share our
              passion for storytelling. Check out our open positions.
            </p>
            <div className="mt-8">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-primary hover:bg-white/90"
                icon={<ArrowRight className="h-4 w-4" />}
                iconPosition="right"
              >
                View Open Positions
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
