import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#1a5c3a",
        "accent-mid": "#2e7d52",
        "accent-light": "#d4ead9",
        ink: "#0f1117",
        "ink-2": "#3d3e46",
        "ink-3": "#7a7b87",
        surface: "#f5f4ef",
        "surface-2": "#edecea",
      },
      fontFamily: {
        display: ["DM Serif Display", "serif"],
        sans: ["Plus Jakarta Sans", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
};
export default config;
