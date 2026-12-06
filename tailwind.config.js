/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#faf8f4',
          100: '#f3efe6',
        },
        ink: {
          50: '#f5f5f4',
          100: '#e7e5e4',
          400: '#a8a29e',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        pine: {
          50: '#eef7f2',
          100: '#d7ecdf',
          500: '#2f7d5b',
          600: '#256a4b',
          700: '#1d543c',
          800: '#164130',
        },
        amber2: {
          50: '#fdf6e9',
          100: '#f9e9c8',
          500: '#d99621',
          600: '#b47c14',
        },
        clay: {
          50: '#fdf1ee',
          100: '#fadfdb',
          500: '#c65b43',
          600: '#a84833',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(28,25,23,.06), 0 8px 24px rgba(28,25,23,.07)',
        lift: '0 2px 4px rgba(28,25,23,.08), 0 16px 40px rgba(28,25,23,.12)',
      },
    },
  },
  plugins: [],
};
