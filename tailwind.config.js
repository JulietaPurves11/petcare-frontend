/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        petcare: {
          green: {
            50: '#F0F7F4',
            100: '#E1EFEA',
            200: '#B8DCD0',
            500: '#1B5E4B',
            600: '#154A3B',
            700: '#0F372C',
          },
          bg: '#F8FAF9',
        }
      }
    },
  },
  plugins: [],
}