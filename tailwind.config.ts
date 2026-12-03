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
        canvas: '#F8F8F6',
        paper: '#FFFFFF',
        ink: '#111827',
        'ink-muted': '#6B7280',
        line: '#E5E7EB',
        teal: {
          50: '#F0F7F6',
          100: '#D6EBE8',
          200: '#AED4CE',
          600: '#136E64',
          700: '#0F5C54',
          800: '#0B4741',
        },
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
}
