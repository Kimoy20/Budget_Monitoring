/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: '#8BAF9C',
          light: '#A9C7B4',
          dark: '#6E9380',
          50: '#F0F5F2',
          100: '#E0EBE4',
          200: '#C2D7CA',
          500: '#8BAF9C',
          600: '#6E9380',
          700: '#577566',
        },
        cream: { DEFAULT: '#F8F7F2', 50: '#FBFAF6', 100: '#F8F7F2', 200: '#F0EEE5' },
        mist: '#A9C4D8',
        peach: '#F2C6B4',
        charcoal: '#303632',
        paper: '#FAFAF7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(48,54,50,0.06), 0 4px 14px rgba(48,54,50,0.05)',
        pop: '0 8px 30px rgba(48,54,50,0.14)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
