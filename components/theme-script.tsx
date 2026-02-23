import * as React from "react";

const THEME_STORAGE_KEY = "fables-theme";

// Inline script to prevent FOUC (Flash of Unstyled Content)
// This runs before React hydration to apply the correct theme immediately
const themeScript = `
(function() {
  const storageKey = "${THEME_STORAGE_KEY}";

  function getTheme() {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored === "light" || stored === "dark" || stored === "system") {
        return stored;
      }
    } catch (e) {}
    return "dark";
  }

  function getSystemTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function resolveTheme(theme) {
    if (theme === "system") {
      return getSystemTheme();
    }
    return theme;
  }

  const theme = getTheme();
  const resolved = resolveTheme(theme);

  // Apply theme class to html element
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(resolved);

  // Update meta theme-color
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", resolved === "dark" ? "#121212" : "#fafafa");
  }
})();
`.trim();

export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  );
}
