/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Cascadia Code"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        dark: {
          950: "#050507",
          900: "#0c0c10",
          800: "#13131a",
          700: "#1a1a24",
          600: "#22222f",
        },
        accent: {
          DEFAULT: "#7c3aed",
          light: "#a855f7",
          glow: "#7c3aed66",
        },
        neon: "#00ff9f",
      },
      boxShadow: {
        glow: "0 0 20px 2px #7c3aed44",
        "glow-neon": "0 0 16px 2px #00ff9f44",
      },
    },
  },
  plugins: [],
}

