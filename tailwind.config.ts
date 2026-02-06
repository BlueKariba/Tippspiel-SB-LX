import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        patriots: {
          950: '#050b17',
          900: '#0b1f39',
          800: '#11274a',
          700: '#1b365d',
          600: '#25406f',
          500: '#35508c',
          400: '#c60c30'
        },
        silver: {
          200: '#e2e6ee',
          300: '#c7ceda',
          400: '#aeb6c4'
        },
        steel: {
          500: '#9fb3c8',
          400: '#c6d4e5',
          300: '#e4ecf6'
        },
        turf: {
          900: '#071024'
        }
      },
      boxShadow: {
        card: '0 30px 80px -40px rgba(5, 9, 20, 0.8)',
        glow: '0 0 0 1px rgba(198, 12, 48, 0.2), 0 18px 50px -30px rgba(198, 12, 48, 0.45)'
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
