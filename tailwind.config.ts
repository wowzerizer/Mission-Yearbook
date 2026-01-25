import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Church-inspired color palette
        primary: {
          50: '#e6f3f7',
          100: '#cce7ef',
          200: '#99cfdf',
          300: '#66b7cf',
          400: '#339fbf',
          500: '#006184', // Main church blue
          600: '#005573',
          700: '#004962',
          800: '#003d51',
          900: '#003140',
        },
        secondary: {
          50: '#f5f7f8',
          100: '#ebeef1',
          200: '#d7dde3',
          300: '#c3ccd5',
          400: '#9baab8',
          500: '#6b8299',
          600: '#5a6d80',
          700: '#495866',
          800: '#38434d',
          900: '#272e33',
        },
        accent: {
          50: '#fef9e7',
          100: '#fdf3cf',
          200: '#fbe79f',
          300: '#f9db6f',
          400: '#f7cf3f',
          500: '#f5c300', // Gold accent
          600: '#c49c00',
          700: '#937500',
          800: '#624e00',
          900: '#312700',
        },
        church: {
          blue: '#006184',
          navy: '#002E5D',
          gold: '#C6A961',
          cream: '#F8F6F1',
          gray: '#6B7280',
          lightGray: '#F3F4F6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'Cambria', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
