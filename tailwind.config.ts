import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

// Tailwind 3 needs an explicit alpha placeholder for utilities like bg-primary/90.
const color = (name: string) =>
  `color-mix(in oklab, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

const surface = (name: string) => ({
  DEFAULT: color(name),
  foreground: color(`${name}-foreground`),
});

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "site-background": "rgb(var(--site-background-rgb) / <alpha-value>)",
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        background: color("background"),
        foreground: color("foreground"),
        primary: surface("primary"),
        secondary: surface("secondary"),
        muted: surface("muted"),
        accent: surface("accent"),
        destructive: surface("destructive"),
        card: surface("card"),
        popover: surface("popover"),
      },
      fontFamily: {
        sans: ["var(--font-site-sans, system-ui)", "sans-serif"],
        mono: ["var(--font-caption)"],
        serif: ["Georgia", "serif"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
