/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F5EF', // the page
        mist: '#E9E3D8', // beige, for panels and photo backings
        leaf: '#294735', // forest green, for buttons and dark sections
        deep: '#1C3325', // forest green, pressed or hovered
        fresh: '#A3B49B', // sage
        ink: '#292D29', // charcoal, for text
        soft: '#5C635B', // charcoal, quieter
        line: '#D8D1C3', // hairlines
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      maxWidth: { page: '1440px' },
    },
  },
  plugins: [],
};
