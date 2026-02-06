import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        turf: {
          950: '#06130d',
          900: '#0b1f17',
          800: '#0f2c21',
          700: '#153b2b',
          600: '#1c4b36',
          500: '#255c43'
        },
        gold: {
          500: '#f6d161',
          400: '#ffd98a',
          300: '#ffe6b6'
        },
        steel: {
          500: '#9fb3c8',
          400: '#c6d4e5',
          300: '#e4ecf6'
        },
        patriots: {
          600: '#0b1f39',
          500: '#1b365d',
          400: '#c81f33'
        },
        seahawks: {
          600: '#002244',
          500: '#0b2f5b',
          400: '#69be28'
        }
      },
      boxShadow: {
        card: '0 30px 80px -40px rgba(5, 20, 12, 0.7)',
        glow: '0 0 0 1px rgba(246, 209, 97, 0.2), 0 18px 50px -30px rgba(246, 209, 97, 0.45)'
      },
      fontFamily: {
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
