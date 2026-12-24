/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#16241b',
        soft: '#56655b',
        line: '#dce4de',
        mist: '#f1f5f2',
        leaf: '#0c5c2e', // the green of the Splina box
        deep: '#07351b',
        fresh: '#a5d68f', // young-leaf green, for accents on dark
      },
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      maxWidth: { page: '1360px' },
    },
  },
  plugins: [],
};
