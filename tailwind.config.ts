export default {
  content: [
    './app/**/*.{vue,js,ts}',
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.{vue,js,ts}',
    './pages/**/*.{vue,js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F5F1',
        paper: '#FFFFFF',
        ink: '#1C1B18',
        'ink-muted': '#5C5850',
        line: '#E5E2DC',
        teal: {
          50: '#EDF5F4',
          100: '#D4E9E6',
          200: '#AED4CE',
          600: '#136E64',
          700: '#0F5C54',
          800: '#0B4741',
        },
        terracotta: {
          50: '#FDF3EE',
          100: '#F9E0D4',
          200: '#F0BEA7',
          600: '#C85A32',
          700: '#A84824',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
}
