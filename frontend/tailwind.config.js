/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#05060C',        // Deep, rich black-blue
        darkCard: '#10111A',      // Slightly lighter card backgrounds
        darkHover: '#1B1C28',     // Card hover state
        darkBorder: '#1A1C2A',    // Subtle lines and borders
        purplePrimary: '#6366F1',  // Indigo/violet primary (e.g. your college, buttons)
        purpleAccent: '#7C3AED',   // Slightly brighter purple for glows/accents
        purpleGlow: 'rgba(124, 58, 237, 0.15)', // Custom glow opacity
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      },
      boxShadow: {
        'purple-glow': '0 0 20px rgba(124, 58, 237, 0.25)',
        'blue-glow': '0 0 20px rgba(59, 130, 246, 0.25)',
        'green-glow': '0 0 20px rgba(16, 185, 129, 0.25)',
        'red-glow': '0 0 20px rgba(239, 68, 68, 0.25)',
      }
    },
  },
  plugins: [],
}
