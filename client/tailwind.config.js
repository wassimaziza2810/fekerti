/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#F2F5FB', 100: '#E3EAF5', 200: '#C3D1E8', 300: '#94ADD3', 400: '#5E82B8', 500: '#3B629E', 600: '#2A4F8A', 700: '#1B3F78', 800: '#13305E', 900: '#0C1E3C', 950: '#071428' },
        emerald: { 50: '#ECFBF4', 100: '#D2F5E6', 200: '#A6EACD', 300: '#6FD9AE', 400: '#2FC48A', 500: '#14A56F', 600: '#0B7F57', 700: '#0A6748', 800: '#0B523B', 900: '#0A4331', 950: '#04261C' },
        sand: { 50: '#FBF7EF', 100: '#F5ECDA', 200: '#EBDCB9', 300: '#DEC690', 400: '#CFAC67', 500: '#BF9349', 600: '#A3773A', 700: '#835D31', 800: '#6C4C2D', 900: '#5A4028' },
        terracotta: { 50: '#FCF2EE', 100: '#F8E0D6', 200: '#F0BFAC', 300: '#E5967A', 400: '#D8724F', 500: '#C2583C', 600: '#A8452C', 700: '#8B3826', 800: '#713024', 900: '#5D2A21' },
        gold: { 100: '#F8EFD3', 200: '#F0DDA4', 300: '#E6C772', 400: '#D8B04A', 500: '#C2952E', 600: '#A07524' },
        ink: { 50: '#F6F7F9', 100: '#ECEEF2', 200: '#D5D9E1', 300: '#B0B7C4', 400: '#858EA0', 500: '#646D80', 600: '#4A5263', 700: '#3A4150', 800: '#262B35', 900: '#13171F' },
      },
      fontFamily: { sans: ['var(--font-sans)'] },
      maxWidth: { prose: '70ch' },
      boxShadow: {
        glass: '0 1px 0 0 rgb(255 255 255 / 0.7) inset, 0 10px 30px -12px rgb(12 30 60 / 0.18), 0 2px 6px -2px rgb(12 30 60 / 0.06)',
        lift: '0 1px 0 0 rgb(255 255 255 / 0.8) inset, 0 28px 60px -20px rgb(12 30 60 / 0.35), 0 10px 20px -10px rgb(12 30 60 / 0.15)',
        'glow-emerald': '0 10px 30px -8px rgb(20 165 111 / 0.55)',
        'glow-terracotta': '0 10px 30px -8px rgb(194 88 60 / 0.55)',
        'glow-navy': '0 10px 30px -8px rgb(12 30 60 / 0.5)',
      },
      backdropBlur: { xs: '2px' },
      keyframes: {
        pulsering: { '0%': { transform: 'scale(1)', opacity: '0.7' }, '100%': { transform: 'scale(2.4)', opacity: '0' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        drift: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(4%,-6%,0) scale(1.08)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        sheen: { '0%': { transform: 'translateX(-120%) skewX(-20deg)' }, '100%': { transform: 'translateX(220%) skewX(-20deg)' } },
      },
      animation: { pulsering: 'pulsering 1.6s ease-out infinite', shimmer: 'shimmer 1.4s infinite', drift: 'drift 22s ease-in-out infinite', float: 'float 6s ease-in-out infinite', sheen: 'sheen 0.9s ease-out' },
    },
  },
  plugins: [],
}
