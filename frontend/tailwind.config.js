/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        gaming: ['Rajdhani', 'sans-serif'],
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      colors: {
        pv: {
          bg: '#100019',
          surface: '#190525',
          headerStart: '#581A83',
          headerEnd: '#28033E',
          card: '#310C49',
          cardHover: '#531483',
          active: '#7515C4',
          purple: '#8B20E8',
          pink: '#FF1688',
          red: '#FF1838',
          diamond: '#00BFFF',
          green: '#65DC00',
          gold: '#FFD700',
          muted: '#C9B8D8',
          border: '#63238C',
        },
      },
    },
  },
  plugins: [],
};
