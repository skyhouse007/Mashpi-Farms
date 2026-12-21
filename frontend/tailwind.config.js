/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0c1410',
          900: '#14241c',
          800: '#1d3629',
          700: '#2a4d3a',
          600: '#3d6b52',
          500: '#528a6a',
        },
        sand: {
          50: '#faf8f4',
          100: '#f3ede3',
          200: '#e5d9c8',
        },
        gold: {
          400: '#c9a962',
          500: '#b8944f',
        },
        'footer-bg': '#121210',
        'footer-text': '#d1d1c7',
        'footer-muted': '#888883',
        'footer-line': '#3a3a36',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        booking: [
          'BlinkMacSystemFont',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};