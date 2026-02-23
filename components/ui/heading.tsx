import * as React from "react";
import { cn } from "@/lib/cn";

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
  weight?: "normal" | "medium" | "semibold" | "bold";
  as?: HeadingLevel;
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      className,
      level = "h2",
      size = "lg",
      weight = "semibold",
      as,
      children,
      ...props
    },
    ref,
  ) => {
    const Component = as || level;

    const sizes = {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
    };

    const weights = {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    };

    return (
      <Component
        ref={ref}
        className={cn(
          "tracking-tight text-foreground",
          sizes[size],
          weights[weight],
          className,
        )}
        {...props}
      >
        {children}
      </Component>
    );
  },
);

Heading.displayName = "Heading";

// Preset heading components for convenience
export const H1 = React.forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level" | "size">
>((props, ref) => (
  <Heading ref={ref} level="h1" size="3xl" weight="bold" {...props} />
));
H1.displayName = "H1";

export const H2 = React.forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level" | "size">
>((props, ref) => (
  <Heading ref={ref} level="h2" size="2xl" weight="bold" {...props} />
));
H2.displayName = "H2";

export const H3 = React.forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level" | "size">
>((props, ref) => (
  <Heading ref={ref} level="h3" size="xl" weight="semibold" {...props} />
));
H3.displayName = "H3";

export const H4 = React.forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level" | "size">
>((props, ref) => (
  <Heading ref={ref} level="h4" size="lg" weight="semibold" {...props} />
));
H4.displayName = "H4";

export { Heading };
