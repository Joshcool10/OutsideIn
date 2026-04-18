import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Inter", "sans-serif"],
      },
      colors: {
        ink: {
          50: "#f6f7fb",
          100: "#eceef5",
          200: "#d5d9e6",
          300: "#b1b8cc",
          400: "#7c86a3",
          500: "#525d7d",
          600: "#3a4361",
          700: "#2a3149",
          800: "#1c2236",
          900: "#121626",
          950: "#0a0d1a",
        },
        brand: {
          50: "#eef5ff",
          100: "#dbe9ff",
          200: "#bcd5ff",
          300: "#8bb6ff",
          400: "#5c90fb",
          500: "#3e6bf0",
          600: "#2a4ee0",
          700: "#213eb8",
          800: "#1f378f",
          900: "#1d3275",
        },
        accent: {
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 16px rgba(16, 24, 40, 0.06)",
        lift: "0 10px 30px rgba(16, 24, 40, 0.10)",
      },
      backgroundImage: {
        "hero-gradient":
          "radial-gradient(1200px 600px at 0% 0%, rgba(99,102,241,0.18), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(139,92,246,0.16), transparent 55%), radial-gradient(700px 400px at 50% 100%, rgba(56,189,248,0.14), transparent 50%)",
      },
    },
  },
  plugins: [],
};

export default config;
