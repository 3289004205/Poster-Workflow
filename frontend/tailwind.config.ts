import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        vitara: "#2B3534"
      },
      fontFamily: {
        display: ['"Inria Serif"', "serif"],
        sans: ['"Helvetica Neue"', "Helvetica", "Arial", "sans-serif"]
      },
      boxShadow: {
        "input-panel": "0 28px 80px rgba(13, 20, 19, 0.34)"
      }
    }
  },
  plugins: []
} satisfies Config;
