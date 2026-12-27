/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ivory: '#FFF8F5',
        ballet: '#F4DCE3',
        dusty: '#DCA5B5',
        rosegold: '#B76E79',
        burgundy: '#79394D',
        plum: '#30222B',
        champagne: '#C9A87C',
        // Remapped Midnight Muse dark luxury scale (deep feminine plum)
        midnight: {
          950: '#140D12',
          900: '#1D131A',
          800: '#271A23',
          700: '#352330',
        },
        cyanGlow: '#B76E79',
        violetGlow: '#C9A87C',
      },
      boxShadow: {
        'bento-dark': '0 0 0 1px rgba(220,165,181,0.16), 0 18px 42px -18px rgba(10,4,9,0.85)',
        'bento-light': '0 0 0 1px rgba(183,110,121,0.16), 0 14px 34px -18px rgba(121,57,77,0.14)',
        'luxury-glow': '0 10px 30px -10px rgba(183,110,121,0.32)',
      },
    },
  },
  plugins: [],
};
