/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F6D5A', // deep Ayurvedic forest green — trust, nature, healing
          dark: '#144B3D',
          light: '#E4F2EC',
        },
        accent: {
          DEFAULT: '#C98A3A', // warm turmeric/saffron gold — heritage, premium
          light: '#FBEFDD',
        },
        secondary: '#7A4B8C', // deep herbal plum
        bg: '#FBF9F4', // warm off-white, like natural paper
        border: '#E7E3D8',
        text: {
          primary: '#1C1C1A',
          muted: '#6B6B63',
        },
        success: '#2E7D32',
        warning: '#C9A227',
        error: '#C0392B',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
