/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#090B0F',
          900: '#11151C',
          850: '#151B24',
          800: '#1B222E',
          700: '#242D3D',
          600: '#334056',
          500: '#4C5B73',
        },
        paper: '#F2F4F8',
        muted: '#9AA5B4',
        dim: '#667385',
        signal: '#54D6FF',
        cyan: '#54D6FF',
      },
      fontFamily: {
        display: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        ui: ['ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.045em',
      },
      maxWidth: {
        frame: '1320px',
      },
    },
  },
  plugins: [],
};
