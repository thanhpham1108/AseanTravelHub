/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          teal:  '#0F766E',
          sky:   '#0284C7',
        },
        neutral: {
          bg:   '#F8FAFC',
          text: '#1E293B',
        },
        success: '#16A34A',
        error:   '#DC2626',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      lineHeight: {
        review: '1.6',
      },
    },
  },
  plugins: [],
}
