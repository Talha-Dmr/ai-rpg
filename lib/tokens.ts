// Design tokens for the Fables UI
// Based on Yön A: Light - Modern SaaS

export const colors = {
  background: "bg-zinc-50",
  surface: "bg-white",
  primary: {
    DEFAULT: "bg-blue-600",
    hover: "bg-blue-700",
    light: "bg-blue-50",
    text: "text-blue-600",
    textHover: "text-blue-700",
    border: "border-blue-600",
  },
  text: {
    primary: "text-zinc-900",
    secondary: "text-zinc-500",
    muted: "text-zinc-400",
  },
  border: "border-zinc-200",
  accent: {
    DEFAULT: "bg-violet-500",
    text: "text-violet-500",
  },
  success: {
    DEFAULT: "bg-emerald-500",
    text: "text-emerald-500",
  },
  error: {
    DEFAULT: "bg-red-500",
    text: "text-red-500",
  },
} as const;

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  "2xl": "48px",
  "3xl": "64px",
} as const;

export const radius = {
  sm: "8px",
  md: "12px",
  lg: "16px",
  full: "9999px",
} as const;

export const shadow = {
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 12px rgba(0,0,0,0.08)",
  lg: "0 8px 24px rgba(0,0,0,0.12)",
} as const;

// Typography scale in pixels
export const typography = {
  xs: "12px",
  sm: "14px",
  base: "16px",
  lg: "20px",
  xl: "24px",
  "2xl": "32px",
  "3xl": "48px",
  "4xl": "64px",
} as const;
