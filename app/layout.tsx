import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeScript } from "@/components/theme-script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Fables - AI-Powered RPG Platform",
    template: "%s | Fables",
  },
  description:
    "Play and create AI-powered tabletop RPGs. Fables brings your adventures to life with intelligent AI as your Dungeon Master.",
  keywords: [
    "AI",
    "RPG",
    "tabletop RPG",
    "D&D",
    "Dungeons and Dragons",
    "TTRPG",
    "Dungeon Master",
    "AI Dungeon Master",
    "adventure",
    "fantasy",
    "role-playing",
    "character creation",
    "world building",
  ],
  authors: [{ name: "Fables Team" }],
  creator: "Fables",
  publisher: "Fables",
  metadataBase: new URL("https://fables.gg"),
  openGraph: {
    title: "Fables - AI-Powered RPG Platform",
    description:
      "Play and create AI-powered tabletop RPGs. Fables brings your adventures to life with intelligent AI as your Dungeon Master.",
    type: "website",
    locale: "en_US",
    siteName: "Fables",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fables - AI-Powered RPG Platform",
    description:
      "Play and create AI-powered tabletop RPGs. Fables brings your adventures to life with intelligent AI as your Dungeon Master.",
    creator: "@fables",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider defaultTheme="dark">
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
