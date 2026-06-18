/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        gold: {
          DEFAULT: '#D4AF37',
          50: 'rgba(212,175,55,0.05)',
          100: 'rgba(212,175,55,0.1)',
          200: 'rgba(212,175,55,0.2)',
          400: 'rgba(212,175,55,0.4)',
        },
        forest: {
          DEFAULT: '#0B132B',
          dark: '#080f1e',
          panel: '#0d1626',
        },
      },
    },
  },
  plugins: [],
};
