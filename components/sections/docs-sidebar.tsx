"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ChevronRight } from "lucide-react";

interface NavItem {
  title: string;
  href?: string;
  children?: NavItem[];
}

const docsNav: NavItem[] = [
  {
    title: "Getting Started",
    children: [
      { title: "Introduction", href: "/docs" },
      { title: "Quick Start", href: "/docs/quick-start" },
      { title: "Installation", href: "/docs/installation" },
    ],
  },
  {
    title: "Core Concepts",
    children: [
      { title: "Stories", href: "/docs/stories" },
      { title: "Characters", href: "/docs/characters" },
      { title: "World Building", href: "/docs/world-building" },
      { title: "AI Generation", href: "/docs/ai-generation" },
    ],
  },
  {
    title: "Features",
    children: [
      { title: "Collaboration", href: "/docs/collaboration" },
      { title: "Exporting", href: "/docs/exporting" },
      { title: "Templates", href: "/docs/templates" },
      { title: "Integrations", href: "/docs/integrations" },
    ],
  },
  {
    title: "API Reference",
    children: [
      { title: "Overview", href: "/docs/api" },
      { title: "Authentication", href: "/docs/api/authentication" },
      { title: "Endpoints", href: "/docs/api/endpoints" },
      { title: "Rate Limits", href: "/docs/api/rate-limits" },
    ],
  },
];

export interface DocsSidebarProps extends React.HTMLAttributes<HTMLElement> {}

const DocsSidebar = React.forwardRef<HTMLElement, DocsSidebarProps>(
  ({ className, ...props }, ref) => {
    const pathname = usePathname();

    return (
      <aside
        ref={ref}
        className={cn(
          "w-64 shrink-0 border-r border-border bg-surface",
          className,
        )}
        {...props}
      >
        <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto py-6 pr-4">
          <nav className="space-y-6">
            {docsNav.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                  {section.title}
                </h3>
                <ul className="space-y-1">
                  {section.children?.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <Link
                        href={item.href || "#"}
                        className={cn(
                          "group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                          pathname === item.href
                            ? "bg-primary-muted text-primary font-medium"
                            : "text-foreground-muted hover:bg-secondary hover:text-foreground",
                        )}
                      >
                        {item.title}
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 opacity-0 transition-opacity",
                            pathname === item.href && "opacity-100",
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    );
  },
);

DocsSidebar.displayName = "DocsSidebar";

export { DocsSidebar };
