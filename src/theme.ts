import { defineTheme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "../astryx-themes";

/**
 * AutoCyberLab theme: extends Astryx neutral with cool instrument-graphite
 * neutrals, a single cobalt signal accent, calm 400-600 weights, and pill
 * corners reserved strictly for sliding controls (Switch, SegmentedControl, ProgressBar).
 */
export const autoCyberTheme = defineTheme({
  name: "auto-cyber-lab",
  extends: themes[defaultThemeSlug],
  color: {
    accent: ["#0057d8", "#3b82f6"],
    neutralStyle: "cool",
    contrast: "standard",
  },
  radius: { base: 6, multiplier: 1.2 },
  motion: { fast: 140, medium: 220, slow: 480, character: "crisp" },
  tokens: {
    "--font-family-body": '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    "--font-family-heading": '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    "--font-family-code": '"SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    "--text-display-2-size": "2.125rem",
    "--text-display-2-weight": "600",
    "--text-display-2-leading": "1.18",
    "--text-display-3-size": "1.875rem",
    "--text-display-3-weight": "600",
    "--text-display-3-leading": "1.15",
    "--text-heading-1-size": "1.75rem",
    "--text-heading-1-weight": "600",
    "--text-heading-1-leading": "1.22",
    "--text-heading-2-size": "1.25rem",
    "--text-heading-2-weight": "600",
    "--text-heading-2-leading": "1.3",
    "--text-heading-3-size": "1.0625rem",
    "--text-heading-3-weight": "600",
    "--text-heading-3-leading": "1.35",
    "--text-heading-4-size": "0.9375rem",
    "--text-heading-4-weight": "600",
    "--text-heading-4-leading": "1.4",
    "--text-large-size": "1.0625rem",
    "--text-large-weight": "400",
    "--text-large-leading": "1.47",
    "--text-body-size": "0.9375rem",
    "--text-body-weight": "400",
    "--text-body-leading": "1.5",
    "--text-label-size": "0.8125rem",
    "--text-label-weight": "500",
    "--text-label-leading": "1.38",
    "--text-supporting-size": "0.8125rem",
    "--text-supporting-weight": "400",
    "--text-supporting-leading": "1.46",
    "--text-code-size": "0.8125rem",
    "--text-code-weight": "400",
    "--text-code-leading": "1.5",
    "--color-accent": ["#0057d8", "#2563eb"],
    "--color-text-accent": ["#0057d8", "#60a5fa"],
    "--color-on-accent": ["#ffffff", "#ffffff"],
    "--color-background-body": ["#f5f6f8", "#16181d"],
    "--color-background-surface": ["#f5f6f8", "#16181d"],
    "--color-background-card": ["#ffffff", "#1f232b"],
    "--color-background-popover": ["#ffffff", "#252932"],
    "--color-background-muted": ["#eef0f3", "#272c36"],
    "--color-border": ["rgba(16, 20, 28, 0.05)", "rgba(255, 255, 255, 0.06)"],
    "--color-border-control": ["rgba(16, 20, 28, 0.09)", "rgba(255, 255, 255, 0.11)"],
    "--radius-container": "1.25rem",
    "--radius-element": "0.75rem",
    "--radius-inner": "0.5rem",
    "--focus-outline-color": "var(--color-accent)",
    "--shadow-low": "0 1px 2px light-dark(rgba(16, 20, 28, 0.04), rgba(0, 0, 0, 0.28)), 0 6px 18px light-dark(rgba(16, 20, 28, 0.05), rgba(0, 0, 0, 0.22))",
  },
  components: {
    button: {
      base: {
        borderRadius: "var(--radius-element)",
        fontWeight: "var(--font-weight-medium)",
      },
    },
    card: {
      base: {
        borderRadius: "var(--radius-container)",
        borderWidth: "0px",
      },
    },
    badge: {
      base: {
        borderRadius: "8px",
        fontWeight: "var(--font-weight-medium)",
      },
    },
  },
});
