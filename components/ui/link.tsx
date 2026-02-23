import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ExternalLink } from "lucide-react";

export interface LinkProps extends React.ComponentProps<typeof Link> {
  external?: boolean;
  variant?: "default" | "muted" | "accent";
  underline?: boolean;
}

const CustomLink = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      className,
      external = false,
      variant = "default",
      underline = false,
      children,
      href,
      ...props
    },
    ref,
  ) => {
    const variants = {
      default: "text-primary hover:text-primary-hover",
      muted: "text-foreground-muted hover:text-foreground",
      accent: "text-accent hover:opacity-80",
    };

    const underlineStyles = underline ? "underline underline-offset-4" : "";

    const linkClasses = cn(
      "inline-flex items-center gap-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm",
      variants[variant],
      underlineStyles,
      className,
    );

    // Check if it's an external URL
    const isExternalUrl =
      typeof href === "string" &&
      (href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:"));

    if (isExternalUrl || external) {
      return (
        <a
          ref={ref}
          href={typeof href === "string" ? href : undefined}
          className={linkClasses}
          target="_blank"
          rel="noopener noreferrer"
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
        </a>
      );
    }

    return (
      <Link ref={ref} href={href} className={linkClasses} {...props}>
        {children}
      </Link>
    );
  },
);

CustomLink.displayName = "Link";

export { CustomLink as Link };
