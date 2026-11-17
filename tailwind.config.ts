import type { Config } from "tailwindcss";

/**
 * Every colour is a CSS variable (see app/globals.css) so light and dark
 * palettes swap with one class on <html>. Channels are stored as "R G B"
 * so Tailwind opacity modifiers like `bg-primary/10` keep working.
 */
const withVar = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: withVar("bg"),
        surface: withVar("surface"),
        ink: withVar("text"),
        muted: withVar("muted"),
        line: withVar("line"),
        primary: withVar("primary"),
        onprimary: withVar("on-primary"),
        accent: withVar("accent"),
        onaccent: withVar("on-accent"),
        tint: withVar("tint"),
        // Standard Indian veg / non-veg marks
        veg: withVar("veg"),
        nonveg: withVar("nonveg"),
        // WhatsApp green is used on WhatsApp buttons only.
        wa: "#1FA855",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      spacing: { header: "4rem" },
      borderRadius: { DEFAULT: "4px", md: "6px", lg: "8px" },
    },
  },
  plugins: [],
};

export default config;
