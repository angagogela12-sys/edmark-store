/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#1F3A2E',
        sage: '#7A9B76',
        sand: '#EDE6D3',
        cream: '#FAF8F2',
        gold: '#E8A33D',
        ink: '#1C1C1A',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        sm: '2px',
      },
    },
  },
  plugins: [],
};
