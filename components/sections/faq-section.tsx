"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    question: "What is Fables and how does it work?",
    answer:
      "Fables is an AI-powered storytelling platform that helps you create interactive narratives, characters, and worlds. Simply describe your story idea, and our AI assists you in developing rich content, branching storylines, and engaging characters.",
  },
  {
    question: "Can I use Fables for free?",
    answer:
      "Yes! Fables offers a free tier that includes 3 stories per month with basic AI generation features. This is perfect for trying out the platform and creating your first interactive stories.",
  },
  {
    question: "What kind of stories can I create with Fables?",
    answer:
      "Fables is versatile and can be used for interactive fiction, tabletop RPG campaigns, educational content, visual novels, and more. Our tools are designed to support any narrative-driven project.",
  },
  {
    question: "Is my content private and secure?",
    answer:
      "Absolutely. Your stories are private by default and stored securely. We use industry-standard encryption and never use your content to train our models without explicit permission.",
  },
  {
    question: "Can I collaborate with others on my stories?",
    answer:
      "Yes! Pro and Enterprise plans include collaboration features. You can invite team members to work on stories together in real-time, with full version history and commenting capabilities.",
  },
  {
    question: "How do I cancel my subscription?",
    answer:
      "You can cancel your subscription at any time from your account settings. Your access will continue until the end of your billing period, and you won't be charged again.",
  },
];

export interface FAQSectionProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
}

const FAQSection = React.forwardRef<HTMLElement, FAQSectionProps>(
  ({ className, title, subtitle, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("py-24 bg-secondary/30", className)}
        {...props}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {title || "Frequently asked questions"}
            </h2>
            {subtitle && (
              <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>
            )}
          </div>

          {/* FAQ Accordion */}
          <Accordion type="single" defaultItems={[]} className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`faq-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    );
  },
);

FAQSection.displayName = "FAQSection";

export { FAQSection };
