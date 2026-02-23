import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  weight?: "normal" | "medium" | "semibold" | "bold";
  color?: "primary" | "secondary" | "muted" | "accent";
  as?: "p" | "span" | "div";
}

const Text = React.forwardRef<HTMLParagraphElement, TextProps>(
  (
    {
      className,
      size = "md",
      weight = "normal",
      color = "primary",
      as: Component = "p",
      children,
      ...props
    },
    ref,
  ) => {
    const sizes = {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-xl",
    };

    const weights = {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    };

    const colors = {
      primary: "text-foreground",
      secondary: "text-foreground-muted",
      muted: "text-foreground-subtle",
      accent: "text-accent",
    };

    return (
      <Component
        ref={ref as React.Ref<HTMLParagraphElement>}
        className={cn(sizes[size], weights[weight], colors[color], className)}
        {...props}
      >
        {children}
      </Component>
    );
  },
);

Text.displayName = "Text";

// Lead text for hero/subtitle sections
export const Lead = React.forwardRef<
  HTMLParagraphElement,
  Omit<TextProps, "size" | "color">
>((props, ref) => <Text ref={ref} size="lg" color="secondary" {...props} />);
Lead.displayName = "Lead";

// Muted text for captions and helper text
export const Muted = React.forwardRef<
  HTMLParagraphElement,
  Omit<TextProps, "color">
>((props, ref) => <Text ref={ref} color="muted" {...props} />);
Muted.displayName = "Muted";

export { Text };
