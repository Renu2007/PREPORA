import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#123C3A',
          'teal-deep': '#0D2C2B',
          'teal-soft': '#1B524F',
          ivory: '#F7F5EF',
          'ivory-muted': '#EFECE3',
          'ivory-border': '#E2DDD0',
          lime: '#C8F169',
          'lime-hover': '#BCE856',
          'lime-soft': '#ECF9C8',
          charcoal: '#263238',
          'charcoal-muted': '#526066',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(18, 60, 58, 0.08)',
        'card-hover': '0 18px 40px -12px rgba(18, 60, 58, 0.14)',
        elevated: '0 24px 60px -16px rgba(18, 60, 58, 0.18)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
