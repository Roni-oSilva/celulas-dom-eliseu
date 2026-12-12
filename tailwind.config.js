/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fff6ed', 100: '#ffead4', 200: '#ffd0a8', 300: '#ffae70',
          400: '#ff8637', 500: '#ff6a10', 600: '#f04f06', 700: '#c73a07',
          800: '#9e2f0e', 900: '#7f290f',
        },
        ink: {
          50: '#f6f6f5', 100: '#e7e6e3', 200: '#d1cfca', 300: '#b0ada5',
          400: '#8d897f', 500: '#726e65', 600: '#5b5850', 700: '#4a4842',
          800: '#2b2a27', 900: '#1a1917', 950: '#0f0e0d',
        },
      },
      boxShadow: {
        glow: '0 10px 40px -10px rgba(255,106,16,.55)',
        card: '0 1px 2px rgba(15,14,13,.04), 0 12px 32px -12px rgba(15,14,13,.18)',
      },
      keyframes: {
        ping2: { '0%': { transform: 'scale(.6)', opacity: '.9' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        dash: { to: { strokeDashoffset: '0' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-100%)' } },
      },
      animation: {
        ping2: 'ping2 2.2s cubic-bezier(0,0,.2,1) infinite',
        float: 'float 5s ease-in-out infinite',
        marquee: 'marquee 38s linear infinite',
      },
    },
  },
  plugins: [],
}
