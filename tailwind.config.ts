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
        cream: {
          50: "#FEFDF8",
          100: "#FBF8EE",
          200: "#F5F0DC",
        },
        earth: {
          50: "#F6F5F0",
          100: "#E8E6DB",
          200: "#D4D0BF",
          300: "#B8B29D",
          400: "#9C947D",
          500: "#827A63",
          600: "#6B634F",
          700: "#554E3F",
          800: "#3E3930",
          900: "#2A2621",
        },
        sage: {
          50: "#F2F5F0",
          100: "#E0E8DB",
          200: "#C1D1B8",
          300: "#9DB78F",
          400: "#7A9D6A",
          500: "#5E8350",
          600: "#4A6840",
          700: "#3A5133",
          800: "#2D3E28",
          900: "#1F2B1C",
        },
        warmgray: {
          50: "#FAF9F7",
          100: "#F0EEEA",
          200: "#E2DFD8",
          300: "#CCC8BD",
          400: "#B0AA9C",
          500: "#948D7E",
          600: "#7A7365",
          700: "#615B4F",
          800: "#49453B",
          900: "#332F28",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        display: ["Outfit", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "card": "16px",
      },
      boxShadow: {
        "card": "0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)",
        "card-hover": "0 2px 6px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
