import type { Config } from 'tailwindcss';

// Tokens ABT Academy (fonte: assets/tokens.css da charte, dezembro 2026)
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        noite: '#111B2E', // bleu nuit
        areia: '#F2E6D3', // sable
        papel: '#FBF7F0', // papier
        laranja: { DEFAULT: '#E8642C', texto: '#A8441A' },
        malaquite: { DEFAULT: '#1F7A5C', 50: '#E8F3EE', 100: '#CFE6DC', 700: '#17604A', 900: '#0F3F31' },
        ardosia: '#3A4250',
        bruma: '#9AA3B2',
        filete: '#E1D9CA',
        conclusao: '#111B2E',
        competencia: '#1F7A5C',
        excelencia: '#E8642C',
      },
      fontFamily: { sans: ['var(--font-montserrat)', 'Montserrat', 'Helvetica Neue', 'Arial', 'sans-serif'] },
      maxWidth: { app: '72rem' },
    },
  },
  plugins: [],
} satisfies Config;
