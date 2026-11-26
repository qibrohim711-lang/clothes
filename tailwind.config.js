/** @type {import('tailwindcss').Config} */
export default {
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
        canvas: '#FFFFFF',
        surface: '#F4F4F2',
        ink: '#0A0A0A',
        body: '#1A1A1A',
        muted: '#737373',
        border: '#E6E6E4',
        crimson: '#991B1B',
        accent: {
          DEFAULT: '#0A0A0A',
          hover: '#1A1A1A',
          light: '#F4F4F2',
          dark: '#0A0A0A',
        },
        fashion: {
          black: '#0A0A0A',
          charcoal: '#1A1A1A',
          stone: '#737373',
          cream: '#F4F4F2',
          sand: '#F4F4F2',
          accent: '#991B1B',
          gold: '#0A0A0A',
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
