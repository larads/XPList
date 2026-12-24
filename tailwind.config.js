/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#090B16',
          deep: '#060710',
          indigo: '#111428',
        },
        surface: {
          DEFAULT: '#161A33',
          elevated: '#1E2342',
          glass: 'rgba(255, 255, 255, 0.06)',
          border: 'rgba(255, 255, 255, 0.10)',
        },
        accent: {
          DEFAULT: '#6C5CE7',
          bright: '#8174FF',
          cyan: '#38BDF8',
          gold: '#F5B731',
          pink: '#EC4899',
          emerald: '#22C55E',
          rose: '#F43F5E',
        },
        ink: {
          primary: '#F8FAFC',
          secondary: '#A5B0D6',
          muted: '#6B7499',
        },
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [],
};
