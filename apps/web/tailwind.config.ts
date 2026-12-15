import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        canvas: '#101B2D',
        surface: '#183B56',
        elevated: '#1F496B',
        brand: {
          DEFAULT: '#19D3C5',
          hover: '#45C6F2',
        },
        gps: {
          fresh: '#10B981',
          approximate: '#F59E0B',
          stale: '#F97316',
          unavailable: '#EF4444',
        },
      },
    },
  },
  plugins: [],
};

export default config;
