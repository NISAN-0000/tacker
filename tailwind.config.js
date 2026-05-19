/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        cyber: {
          bg: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          card: 'var(--bg-card)',
          hover: 'var(--bg-hover)',
          cyan: 'var(--accent-cyan)',
          amber: 'var(--accent-amber)',
          red: 'var(--accent-red)',
          purple: 'var(--accent-purple)',
          green: 'var(--accent-green)',
          teal: 'var(--accent-teal)',
          text: 'var(--text-primary)',
          textSecondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          dim: 'var(--text-dim)'
        }
      },
      boxShadow: {
        glow: '0 4px 24px rgba(122,162,247,0.08)'
      }
    }
  },
  plugins: []
};
