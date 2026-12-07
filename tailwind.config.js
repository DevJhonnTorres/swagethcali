/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    // Esquinas rectas (sistema Zynex Labs): radius <= 2px, salvo "full" para puntos
    borderRadius: {
      none: '0',
      sm: '2px',
      DEFAULT: '2px',
      md: '2px',
      lg: '2px',
      xl: '2px',
      '2xl': '2px',
      '3xl': '2px',
      full: '9999px',
    },
    extend: {
      colors: {
        // Tokens del sistema de diseño Zynex Labs
        ink: '#0a0a0a',
        surface: '#f7f7f7',
        'surface-2': '#f0f0f0',
        line: '#e4e4e4',
        muted: '#5a5a5a',
        label: '#6b6b6b',
        dim: '#9a9a9a',
        blue: '#1e3a8a',
        ok: '#16a34a',
      },
      fontFamily: {
        display: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', '-apple-system', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
        // alias heredados de la versión anterior
        heading: ['var(--font-space-grotesk)', 'system-ui', 'sans-serif'],
        body: ['var(--font-inter)', '-apple-system', 'system-ui', 'sans-serif'],
        alt: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
