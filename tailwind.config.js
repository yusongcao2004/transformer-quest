/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        tum: '#0065BD',
        ink: '#081A33',
        panel: '#0D2344',
        cyanline: '#7BDFF2'
      },
      boxShadow: {
        glow: '0 0 30px rgba(123, 223, 242, 0.24)'
      }
    }
  },
  plugins: []
};
