/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F7F2',
        surface: '#FFFFFF',
        ink: '#18251E',
        muted: '#626B64',
        forest: {
          DEFAULT: '#234D3C',
          light: '#2F6550',
          tint: '#EBF0ED',
        },
        brass: {
          DEFAULT: '#B58B48',
          light: '#C9A262',
          tint: '#F5EFE3',
        },
        rule: '#E1E5DE',
        gain: '#2D6A4F',
        loss: '#9E3A34',
        'loss-tint': '#F9ECEB',
        'gain-tint': '#EBF3EE',
      },
      fontFamily: {
        serif: ['Georgia', '"Iowan Old Style"', '"Palatino Linotype"', 'Palatino', '"Times New Roman"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '8px',
        input: '6px',
      },
    },
  },
  plugins: [],
};
