/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream:  '#f0e8d5',
        aged:   '#e2d4b7',
        burnt:  '#c9943a',
        rust:   '#a63d2f',
        ink:    '#1a1209',
        shadow: '#0d0a05',
        mid:    '#5c4a2a',
        accent: '#d4681e',
        faded:  '#8a7458',
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        elite:    ['"Special Elite"', 'cursive'],
        courier:  ['"Courier Prime"', 'monospace'],
      },
      animation: {
        fadeUp:  'fadeUp 0.3s ease forwards',
        blink:   'blink 1.2s infinite',
        favPop:  'favPop 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        pulseGlow: 'pulseGlow 3s infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to:   { opacity: 1, transform: 'translateY(0)' },
        },
        blink: {
          '0%, 80%, 100%': { opacity: 0.2, transform: 'scale(0.8)' },
          '40%':           { opacity: 1,   transform: 'scale(1)'   },
        },
        favPop: {
          '0%':   { transform: 'scale(1)'   },
          '50%':  { transform: 'scale(1.4)' },
          '100%': { transform: 'scale(1)'   },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '-2px 0 10px rgba(201,148,58,0.1)' },
          '50%':       { boxShadow: '-4px 0 20px rgba(201,148,58,0.3)' },
        },
      },
    },
  },
  plugins: [],
}
