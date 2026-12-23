/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Değerler app/globals.css içindeki tasarım değişkenleriyle aynıdır.
      colors: {
        night: '#0D0C0A',
        panel: '#171512',
        raised: '#221F1A',
        line: { DEFAULT: '#2E2A23', strong: '#4A4335' },
        ink: { DEFAULT: '#F4EDE0', soft: '#BDB3A2', mute: '#968C7B' },
        gold: { DEFAULT: '#D9AE62', light: '#E9C684', dark: '#B98A3E' },
      },
      fontFamily: {
        serif: ['var(--font-display)'],
        sans: ['var(--font-body)'],
      },
    },
  },
  plugins: [],
}
