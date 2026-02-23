"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { useTheme } from "@/components/providers/theme-provider";
import { Sun, Moon, Monitor, ChevronDown } from "lucide-react";

type ThemeOption = "light" | "dark" | "system";

const themeOptions: { value: ThemeOption; label: string; icon: typeof Sun }[] =
  [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

export interface ThemeToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "dropdown" | "simple" | "icon";
  showLabel?: boolean;
}

const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  ({ className, variant = "dropdown", showLabel = false, ...props }, ref) => {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const [isOpen, setIsOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);
    const buttonRef = React.useRef<HTMLButtonElement>(null);

    // Close dropdown when clicking outside
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
          document.removeEventListener("mousedown", handleClickOutside);
      }
    }, [isOpen]);

    // Handle keyboard navigation
    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (variant !== "dropdown") return;

      switch (event.key) {
        case "Enter":
        case " ":
          event.preventDefault();
          setIsOpen(!isOpen);
          break;
        case "Escape":
          setIsOpen(false);
          break;
        case "ArrowDown":
          event.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            const currentIndex = themeOptions.findIndex(
              (opt) => opt.value === theme,
            );
            const nextIndex = (currentIndex + 1) % themeOptions.length;
            setTheme(themeOptions[nextIndex].value);
          }
          break;
        case "ArrowUp":
          event.preventDefault();
          if (isOpen) {
            const currentIndex = themeOptions.findIndex(
              (opt) => opt.value === theme,
            );
            const prevIndex =
              (currentIndex - 1 + themeOptions.length) % themeOptions.length;
            setTheme(themeOptions[prevIndex].value);
          }
          break;
      }
    };

    const currentIcon = resolvedTheme === "dark" ? Moon : Sun;
    const currentLabel =
      themeOptions.find((opt) => opt.value === theme)?.label ?? "System";

    // Simple toggle (just light/dark)
    if (variant === "simple") {
      return (
        <button
          ref={ref}
          type="button"
          className={cn(
            "inline-flex items-center justify-center rounded-lg p-2",
            "text-foreground-muted hover:text-foreground hover:bg-secondary",
            "transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            className,
          )}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
          {...props}
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5" aria-hidden="true" />
          )}
          {showLabel && (
            <span className="ml-2 text-sm font-medium">
              {resolvedTheme === "dark" ? "Light" : "Dark"}
            </span>
          )}
        </button>
      );
    }

    // Icon-only toggle
    if (variant === "icon") {
      const Icon = currentIcon;
      return (
        <button
          ref={ref}
          type="button"
          className={cn(
            "inline-flex items-center justify-center rounded-lg p-2",
            "text-foreground-muted hover:text-foreground hover:bg-secondary",
            "transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            className,
          )}
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label="Toggle theme"
          {...props}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {showLabel && (
            <span className="ml-2 text-sm font-medium">{currentLabel}</span>
          )}
        </button>
      );
    }

    // Dropdown variant (default)
    return (
      <div ref={dropdownRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3 py-2",
            "text-sm font-medium",
            "text-foreground-muted hover:text-foreground",
            "bg-transparent hover:bg-secondary",
            "border border-border hover:border-border",
            "transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isOpen && "ring-2 ring-ring ring-offset-2",
            className,
          )}
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label="Select theme"
          {...props}
        >
          {React.createElement(currentIcon, {
            className: "h-4 w-4",
            "aria-hidden": true,
          })}
          <span>{currentLabel}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              isOpen && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        {/* Dropdown menu */}
        {isOpen && (
          <div
            className={cn(
              "absolute right-0 z-50 mt-2 min-w-[140px]",
              "rounded-lg border border-border bg-surface p-1",
              "shadow-lg animate-fade-in",
            )}
            role="listbox"
            aria-label="Theme options"
          >
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-3 py-2",
                    "text-sm font-medium",
                    "transition-colors duration-150",
                    isSelected
                      ? "bg-primary-muted text-primary"
                      : "text-foreground-muted hover:bg-secondary hover:text-foreground",
                  )}
                  onClick={() => {
                    setTheme(option.value);
                    setIsOpen(false);
                    buttonRef.current?.focus();
                  }}
                  role="option"
                  aria-selected={isSelected}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{option.label}</span>
                  {isSelected && (
                    <span
                      className="ml-auto text-primary"
                      aria-label="Selected"
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  },
);

ThemeToggle.displayName = "ThemeToggle";

export { ThemeToggle };
