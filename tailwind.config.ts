import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Hire-a-Pestie brand: lime-green ring, orange character, charcoal wordmark
        cream: {
          50:  "#F8FBF0",
          100: "#F0F7E0",
          200: "#E1EFC3",
          300: "#CFE3A0",
        },
        violet: {            // primary = brand green
          50:  "#F2F9EC",
          100: "#DFF0D3",
          400: "#6CC52B",
          500: "#4FAE22",
          600: "#37921A",
          700: "#277312",
          900: "#0F3B0A",
        },
        accent: {            // buttons = vivid green, as in the design
          50:  "#F2F9EC",
          100: "#DFF0D3",
          400: "#5CBF25",
          500: "#3C9E1A",
          600: "#2C8212",
          700: "#20640D",
          900: "#0F3B0A",
        },
        navy: {              // deep forest green for dark bands
          700: "#1A5C15",
          800: "#12480F",
          900: "#0B320A",
        },
        ink: {               // headings and body text
          900: "#151B2C",
          700: "#323A4A",
          500: "#5C6474",
          300: "#9CA3AF",
          100: "#DDE1E7",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Poppins", "Inter", "sans-serif"],
      },
      boxShadow: {
        card: "0 6px 20px -8px rgba(21,27,44,0.18)",
        "card-lg": "0 18px 40px -16px rgba(21,27,44,0.28)",
        violet: "0 8px 22px -8px rgba(55,146,26,0.55)",
      },
    },
  },
  plugins: [],
};

export default config;
