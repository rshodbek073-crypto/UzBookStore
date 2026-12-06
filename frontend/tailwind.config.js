/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F3',
        paper: '#FFFFFF',
        ink: { DEFAULT: '#28231F', soft: '#6B625A', dark: '#29231F' },
        line: '#EAE4DC',
        accent: { DEFAULT: '#B66B45', light: '#DDA77F', dark: '#9A5733' },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(40,35,31,.04), 0 8px 24px -12px rgba(40,35,31,.12)',
        lift: '0 18px 40px -16px rgba(40,35,31,.28)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(14px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideIn: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
        pop: { '0%': { opacity: 0, transform: 'scale(.96)' }, '100%': { opacity: 1, transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'fade-up': 'fadeUp .5s ease both',
        'fade-in': 'fadeIn .25s ease both',
        'slide-in': 'slideIn .3s cubic-bezier(.22,.8,.3,1) both',
        pop: 'pop .22s ease both',
      },
    },
  },
  plugins: [],
};
