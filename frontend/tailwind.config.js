/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        gym: {
          bg: "#05080b",
          surface: "#0a1016",
          card: "#0c131a",
          cardHover: "#111c26",
          border: "#1a2836",
          accent: "#06b6d4",
          accentDark: "#0e7490",
          primary: "#06b6d4",
          good: "#06b6d4",
          warn: "#f6ae2d",
          danger: "#ef4444",
          muted: "#8b9bb0",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
