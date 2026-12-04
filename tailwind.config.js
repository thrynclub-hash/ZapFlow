/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F8FAFC',            // fundo neutro clean (Slate 50)
        card: '#FFFFFF',          // superfícies de card branco puro
        border: '#E2E8F0',        // borda sutil (Slate 200)
        accent: '#2563EB',        // azul corporativo clean (Blue 600)
        'accent-dim': '#1D4ED8',  // hover (Blue 700)
        violet: '#7C3AED',        // destaque secundário raro
        gold: '#D97706',          // alerta/destaque âmbar
        muted: '#64748B',         // texto secundário (Slate 500)
        surface: '#F1F5F9',       // fundo sutil de inputs/hover (Slate 100)
        ink: '#0F172A',           // texto principal (Slate 900)
        white: '#0F172A',         // legado: compatibilidade com páginas antigas
        'pure-white': '#FFFFFF',  // branco literal (#FFFFFF)
        'on-accent': '#FFFFFF',   // texto branco puro sobre botões bg-accent
      },
      fontFamily: {
        display: ['Archivo', 'sans-serif'],
        body: ['Archivo', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
