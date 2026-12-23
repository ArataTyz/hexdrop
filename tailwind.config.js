/** Дизайн-токены HexDrop */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#141122',
        card: '#1C1930',
        card2: '#242040',
        line: '#2F2A52',
        accent: '#5B4BC9',
        active: '#E8365D',
        price: '#6FF0B0',
        bonus: '#FFB870',
        mute: '#8F8AB8',
        r: {
          con: '#B0C3D9',
          ind: '#6A9FE0',
          mil: '#4FB4FF',
          res: '#8E5BFF',
          cla: '#F04BC8',
          cov: '#EB4B4B',
          gold: '#FFC54D',
        },
      },
      fontFamily: { sans: ['Montserrat', 'system-ui', 'sans-serif'] },
      boxShadow: {
        neon: '0 0 0 1px rgba(91,75,201,.6), 0 0 24px rgba(91,75,201,.45)',
      },
    },
  },
  plugins: [],
};
