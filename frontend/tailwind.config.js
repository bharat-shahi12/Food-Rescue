/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          light: '#4ade80',
          DEFAULT: '#16a34a',
          dark: '#15803d',
        },
        fresh: {
          light: '#86efac',
          DEFAULT: '#22c55e',
          dark: '#166534',
        },
        warm: {
          light: '#fdba74',
          DEFAULT: '#f97316',
          dark: '#c2410c',
        },
        cream: '#fdfbf7',
        charcoal: '#1f2937',
      }
    },
  },
  plugins: [],
}
