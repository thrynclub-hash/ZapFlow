/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Identidade Marusso (leonardomarusso.com.br) — extraída do CSS do
        // site em 2026-12-21: creme quente, bege, azul elétrico, verde.
        bg: '#F6F4EF',            // fundo creme quente
        card: '#FFFDF8',          // card off-white quente
        border: '#E7E1D4',        // borda bege sutil
        accent: '#0029E9',        // azul elétrico Marusso (destaque)
        'accent-dim': '#0022BC',  // hover (azul mais escuro)
        violet: '#7C3AED',        // destaque secundário raro
        gold: '#B45309',          // alerta/destaque âmbar (escuro p/ creme)
        muted: '#7A736A',         // texto secundário (quente)
        surface: '#EFE9DC',       // fundo sutil de inputs/hover (bege)
        ink: '#211D15',           // texto principal (quase preto quente)
        white: '#211D15',         // legado: compatibilidade com páginas antigas
        'pure-white': '#FFFFFF',  // branco literal (#FFFFFF)
        'on-accent': '#FFFFFF',   // texto branco puro sobre botões bg-accent
        success: '#177245',       // verde Marusso (status ok/conectado)
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Archivo', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
