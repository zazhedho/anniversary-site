/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ultramarine: "#2036c8",
        "ultramarine-deep": "#172baf",
        coral: "#f14f40",
        tape: "#17191f",
        oxide: "#8b4b35",
        label: "#f3f7fc",
        smoke: "#333b4a",
        success: "#176b45",
        warning: "#8a4b08",
        error: "#b42318",
      },
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        hand: ["'Caveat'", "cursive"],
        label: ["'Roboto Condensed'", "'Arial Narrow'", "sans-serif"],
        sans: ["'Source Sans 3'", "sans-serif"],
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        drift: "drift 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
