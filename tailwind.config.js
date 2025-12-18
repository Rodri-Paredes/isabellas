/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'isabella-navy': {
          DEFAULT: '#1B3B5F',
          light: '#2C4A6B',
          dark: '#0F2540',
        },
        'isabella-cream': {
          DEFAULT: '#F5F1E8',
          light: '#FAF8F3',
          dark: '#E8E2D5',
        },
        'isabella-accent': {
          DEFAULT: '#8B7355',
          light: '#A68A6F',
          dark: '#6B5A47',
        },
      },
    },
  },
  plugins: [],
};
