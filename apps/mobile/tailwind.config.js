/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Paleta BibliaAI — modo oscuro profundo
        brand: {
          50:  "#F0EEFF",
          100: "#DDD9FF",
          200: "#BDB6FF",
          300: "#9B92FF",
          400: "#7B6EFF",
          500: "#6C5CE7",  // primario
          600: "#5A4BD1",
          700: "#4A3BB8",
          800: "#392D9A",
          900: "#2A1F7A",
        },
        gold: {
          400: "#F4D03F",
          500: "#F0C040",
          600: "#D4A017",
        },
        dark: {
          900: "#0F0A1E",  // fondo principal
          800: "#16102B",
          700: "#1E1535",
          600: "#26194A",
          500: "#2E2060",
        },
        surface: {
          DEFAULT: "#1A1030",
          elevated: "#221840",
          border: "#2E2060",
        },
      },
      fontFamily: {
        sans: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        semibold: ["Inter_600SemiBold"],
        bold: ["Inter_700Bold"],
        serif: ["PlayfairDisplay_400Regular"],
        "serif-bold": ["PlayfairDisplay_700Bold"],
        "serif-italic": ["PlayfairDisplay_400Regular_Italic"],
      },
    },
  },
  plugins: [],
};
