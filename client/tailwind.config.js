/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        duo: {
          green: '#58cc02',
          greenDark: '#58a700',
          blue: '#1cb0f6',
          purple: '#ce82ff',
          gold: '#ffc800',
          red: '#ff4b4b',
          orange: '#ff9600',
          ink: '#3c3c3c',
          gray: '#afafaf',
          grayLight: '#e5e5e5',
          bg: '#fff',
        },
      },
      fontFamily: {
        sans: ['"din-round"', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        duo: '0 4px 0 0 rgba(0,0,0,0.15)',
        'duo-green': '0 4px 0 0 #58a700',
        'duo-blue': '0 4px 0 0 #1899d6',
        'duo-gray': '0 2px 0 0 #e5e5e5',
      },
      borderRadius: {
        duo: '16px',
      },
    },
  },
  plugins: [],
};
