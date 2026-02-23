import * as React from "react";
import { cn } from "@/lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  rounded?: "sm" | "md" | "lg" | "full";
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, width, height, rounded = "md", style, ...props }, ref) => {
    const roundedStyles = {
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      full: "rounded-full",
    };

    return (
      <div
        ref={ref}
        aria-busy="true"
        className={cn(
          "animate-pulse bg-secondary",
          roundedStyles[rounded],
          className,
        )}
        style={{
          width: typeof width === "number" ? `${width}px` : width,
          height: typeof height === "number" ? `${height}px` : height,
          ...style,
        }}
        {...props}
      />
    );
  },
);

Skeleton.displayName = "Skeleton";

// Preset skeleton components
const SkeletonText = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <Skeleton
    ref={ref}
    height={16}
    rounded="sm"
    className={cn("w-full", className)}
    {...props}
  />
));
SkeletonText.displayName = "SkeletonText";

const SkeletonCircle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { size?: number }
>(({ className, size = 40, ...props }, ref) => (
  <Skeleton
    ref={ref}
    width={size}
    height={size}
    rounded="full"
    className={className}
    {...props}
  />
));
SkeletonCircle.displayName = "SkeletonCircle";

const SkeletonCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-xl border border-border bg-surface p-6 space-y-4",
      className,
    )}
    {...props}
  >
    <Skeleton height={20} width="60%" />
    <Skeleton height={16} width="100%" />
    <Skeleton height={16} width="80%" />
  </div>
));
SkeletonCard.displayName = "SkeletonCard";

export { Skeleton, SkeletonText, SkeletonCircle, SkeletonCard };
