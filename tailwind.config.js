/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0A0A0A',
          hover: '#1A1A1A',
        },
        secondary: '#FFFFFF',
        canvas: {
          DEFAULT: '#FAFAFA',
          dark: '#050505',
        },
        surface: {
          DEFAULT: '#F2F2F0',
          dark: '#111111',
        },
        ink: {
          DEFAULT: '#0A0A0A',
          dark: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#6E6E6E',
          dark: '#8E8E8E',
        },
        crimson: '#991B1B',
        accent: {
          DEFAULT: '#0A0A0A',
          hover: '#1A1A1A',
          light: '#F2F2F0',
          dark: '#050505',
        },
        fashion: {
          black: '#050505',
          charcoal: '#111111',
          stone: '#8E8E8E',
          cream: '#F2F2F0',
          sand: '#FAFAFA',
          accent: '#991B1B',
          gold: '#C5A46D',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      aspectRatio: {
        '3/4': '3 / 4',
        '4/5': '4 / 5',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
