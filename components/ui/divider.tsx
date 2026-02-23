import * as React from "react";
import { cn } from "@/lib/cn";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
}

const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, orientation = "horizontal", size = "md", ...props }, ref) => {
    const sizes = {
      sm: orientation === "horizontal" ? "h-px" : "w-px",
      md: orientation === "horizontal" ? "h-0.5" : "w-0.5",
      lg: orientation === "horizontal" ? "h-1" : "w-1",
    };

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        className={cn(
          "bg-border",
          orientation === "horizontal" ? "w-full" : "h-full self-stretch",
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);

Divider.displayName = "Divider";

export { Divider };
