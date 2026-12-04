import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta neutra/oscura elegante para estética y cuidado personal
        bg: {
          primary: "#09090D",
          secondary: "#121218",
          elevated: "#1A1A23",
        },
        gold: {
          DEFAULT: "#D4AF37",
          light: "#E8CB6B",
          muted: "#9A7E26",
        },
        ink: {
          primary: "#F5F4F0",
          secondary: "#A6A6B8",
          muted: "#6E6E82",
        },
        line: {
          subtle: "#242432",
          strong: "#343448",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
