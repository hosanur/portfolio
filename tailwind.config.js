/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#08090A',
          900: '#0D0E10',
          850: '#121316',
          800: '#17191C',
          700: '#22252A',
          600: '#2E3238',
          500: '#454A52',
        },
        paper: '#ECE9E2',
        muted: '#9AA0A8',
        dim: '#646A73',
        signal: '#3D7BFF',
        cyan: '#5CCFE0',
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
