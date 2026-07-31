/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        adminBg: '#0F1210', // Dedicated dark sidebar backdrop
        primary: {
          DEFAULT: '#1F6D5A',
          dark: '#144B3D',
          light: '#E4F2EC',
        },
        accent: {
          DEFAULT: '#C98A3A',
          light: '#FBEFDD',
        },
        border: '#E2E8F0',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
