/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        '4xl': '2rem',
        '5xl': '3rem', // Pour cet aspect "bulle" ultra moderne
      },
      colors: {
        'classic-dark': '#1a1a1a',
        'classic-gray': '#f4f4f2',
        'classic-accent': '#ffcc00', // Jaune/Doré pour le côté Premium
      }
    },
  },
  plugins: [],
}