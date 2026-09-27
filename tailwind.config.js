/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: token('paper'),
        surface: token('surface'),
        fg: token('fg'),
        muted: token('muted'),
        faint: token('faint'),
        line: token('line'),
        accent: token('accent'),
        q: token('q'),
        k: token('k'),
        v: token('v'),
        good: token('good'),
        bad: token('bad')
      },
      fontFamily: {
        sans: ['"Inter Variable"', '"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', '"PingFang SC"', '"Hiragino Sans GB"', 'sans-serif'],
        serif: ['"Newsreader"', '"Songti SC"', '"Noto Serif SC"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SF Mono"', 'Menlo', 'monospace']
      },
      boxShadow: {
        lift: '0 1px 0 rgb(var(--line) / 0.08), 0 8px 24px -12px rgb(var(--fg) / 0.12)'
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)'
      }
    }
  },
  plugins: []
};
