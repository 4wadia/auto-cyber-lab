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
  radius: { base: 4, multiplier: 1 },
  motion: { fast: 140, medium: 220, slow: 480, character: "crisp" },
  tokens: {
    "--color-accent": ["#0057d8", "#2563eb"],
    "--color-text-accent": ["#0057d8", "#60a5fa"],
    "--color-on-accent": ["#ffffff", "#ffffff"],
    "--color-background-body": ["#f5f6f8", "#16181d"],
    "--color-background-surface": ["#f5f6f8", "#16181d"],
    "--color-background-card": ["#ffffff", "#1f232b"],
    "--color-background-popover": ["#ffffff", "#252932"],
    "--color-background-muted": ["#eef0f3", "#272c36"],
    "--color-border": ["rgba(16, 20, 28, 0.08)", "rgba(255, 255, 255, 0.09)"],
    "--focus-outline-color": "var(--color-accent)",
    "--shadow-low": "0 1px 2px light-dark(#10141c0a, #00000040), 0 4px 12px light-dark(#10141c06, #00000024)",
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
      },
    },
    badge: {
      base: {
        borderRadius: "6px",
        fontWeight: "var(--font-weight-medium)",
      },
    },
  },
});
