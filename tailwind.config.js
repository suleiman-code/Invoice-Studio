/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Syne', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        urdu: ['"Noto Nastaliq Urdu"', 'serif'],
      },
      colors: {
        navy: { DEFAULT: '#0f1623', light: '#151f31', muted: '#1a2740' },
        orange: { DEFAULT: '#f97316', light: '#fb923c', dark: '#ea580c' },
      },
    },
  },
  plugins: [],
}
