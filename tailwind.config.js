/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090A0E',
        graphite: '#17191F',
        midnightNavy: '#142238',
        deepBordeaux: '#250B11',
        darkBordeaux: '#351018',
        signatureBordeaux: '#521522',
        crimsonSilk: '#85283B',
        pewter: '#92949B',
        pearlWhite: '#E5E0DC',
        ashSilver: '#A9A5A5'
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace']
      }
    }
  },
  plugins: []
}
