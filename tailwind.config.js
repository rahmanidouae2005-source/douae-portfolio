/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        midnight: {
          950: '#050914',
          900: '#0B1224',
          800: '#0E172D',
          700: '#152240',
        },
        cyanGlow: '#22D3EE',
        violetGlow: '#818CF8',
      },
      boxShadow: {
        'bento-dark': '0 0 0 1px rgba(148,163,184,0.12), 0 16px 40px -16px rgba(2,6,23,0.75)',
        'bento-light': '0 0 0 1px rgba(15,23,42,0.08), 0 14px 32px -16px rgba(15,23,42,0.12)',
      }
    },
  },
  plugins: [],
};
