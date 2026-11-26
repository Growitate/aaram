import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FAF6F0',
          100: '#F2EADF',
          300: '#DCC9B0',
        },
        camel: {
          500: '#B08968',
        },
        brown: {
          700: '#6B4A32',
          900: '#2B1D14',
        },
        'cream-white': '#FFFDF9',
        terracotta: {
          100: '#F7E7E0',
          400: '#D96E4E',
          500: '#B84C2E',
          600: '#9A3B21',
        },
        teal: {
          100: '#E3F1F2',
          500: '#29747C',
          600: '#1D5C63',
        },
        ochre: {
          100: '#FAF0DC',
          500: '#D4943A',
        },
        olive: {
          100: '#E5EFEA',
          600: '#2F5746',
        },
      },
      fontFamily: {
        display: ['"Manrope"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        display: '-0.03em',
        micro: '0.18em',
        wordmark: '0.22em',
      },
      borderRadius: {
        card: '16px',
        media: '24px',
        hero: '32px',
      },
      maxWidth: {
        site: '1360px',
        reading: '720px',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
