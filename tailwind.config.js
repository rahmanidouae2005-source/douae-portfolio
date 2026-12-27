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
        // DR — THE PINK INTELLIGENCE EMPIRE Core Palette
        pearl: '#FFF0F5',
        ivory: '#FFFAF7',
        ballet: '#F5C2D7',
        sigpink: '#E88DB2',
        dusty: '#E88DB2',
        deeprose: '#A7436B',
        rosegold: '#A7436B',
        burgundy: '#702343',
        champagne: '#D9B78C',
        plum: '#291827',
        // Deep Feminine Luxury Midnight Plum scale
        midnight: {
          950: '#160B15',
          900: '#211120',
          800: '#291827',
          700: '#3B2238',
        },
        // 360° Luxury Neutral Remap: replaces cold blue-gray slate with warm ivory/pearl/plum
        slate: {
          50: '#FFF0F5',
          100: '#FCE4EE',
          200: '#F5C2D7',
          300: '#E8A8C3',
          400: '#B57B95',
          500: '#8A566E',
          600: '#683B51',
          700: '#492539',
          800: '#351B2D',
          900: '#291827',
          950: '#180D17',
        },
        // 360° Luxury Accent Remap: replaces generic tech cyan & indigo with Signature Pink / Deep Rose / Burgundy / Champagne
        cyan: {
          50: '#FFF0F5',
          100: '#FDE0EC',
          200: '#F5C2D7',
          300: '#F0A6C4',
          400: '#E88DB2',
          500: '#C8608B',
          600: '#A7436B',
          700: '#8B3156',
          800: '#702343',
          900: '#541932',
          950: '#350D1E',
        },
        indigo: {
          50: '#FFF6F0',
          100: '#FCE9DC',
          200: '#F3D7BA',
          300: '#E6C69F',
          400: '#D9B78C',
          500: '#C38F7A',
          600: '#A7436B',
          700: '#8A3054',
          800: '#702343',
          900: '#4D172E',
          950: '#2B0B19',
        },
        cyanGlow: '#E88DB2',
        violetGlow: '#D9B78C',
      },
      boxShadow: {
        'bento-dark': '0 0 0 1px rgba(245,194,215,0.18), 0 18px 42px -18px rgba(15,6,14,0.88)',
        'bento-light': '0 0 0 1px rgba(167,67,107,0.16), 0 14px 34px -18px rgba(112,35,67,0.16)',
        'luxury-glow': '0 10px 32px -10px rgba(232,141,178,0.42)',
      },
    },
  },
  plugins: [],
};
