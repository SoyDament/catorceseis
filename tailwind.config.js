/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 14,6 Brand Colors (Papelería & Diseño)
        'brand-burgundy': '#800020',
        'brand-brown-dark': '#5c3717',
        'brand-brown-medium': '#825e41',
        'brand-tan': '#dfc2aa',
        'brand-beige': '#e7ded1',
        'brand-white': '#ffffff',

        // Party Theme (Night Event)
        'party-bg': '#050505',
        'party-neon': '#7B2CBF', // Purple glow
        'party-accent': '#FF007F', // Pink accent
        'party-text': '#FFFFFF',

        // Invitation Theme (Otoño / Romántico)
        'invitation-bg': '#FDFBF7', // Crema / Pergamino
        'invitation-text': '#4E342E', // Marrón oscuro
        'invitation-gold': '#D7CCC8', // Ocre pálido
        'invitation-brown': '#5D4037', // Chocolate
      },
      fontFamily: {
        'serif': ['"Playfair Display"', 'serif'],
        'sans': ['"Inter"', 'sans-serif'],
        'party': ['"Space Grotesk"', 'sans-serif'],
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #7B2CBF' },
          '100%': { boxShadow: '0 0 20px #FF007F, 0 0 10px #7B2CBF' },
        },
      },
    },
  },
  plugins: [],
}
