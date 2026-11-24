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
          DEFAULT: '#111111',
          hover: '#222222',
        },
        secondary: '#FFFFFF',
        canvas: '#F8F8F8',
        accent: {
          DEFAULT: '#C5A46D',
          hover: '#B5945D',
          light: '#F8F4EE',
          dark: '#9E7E49',
        },
        body: '#333333',
        muted: '#767676',
        border: '#E5E5E5',
        // Fashion aliases
        fashion: {
          black: '#111111',
          charcoal: '#222222',
          stone: '#767676',
          cream: '#F8F8F8',
          sand: '#F5EFE6',
          accent: '#C5A46D',
          gold: '#C5A46D'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      aspectRatio: {
        '3/4': '3 / 4',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-in-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
