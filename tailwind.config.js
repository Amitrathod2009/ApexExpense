/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'media',
  // NOTE: Use content instead of purge for Tailwind v3/NativeWind v4
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#111827',
          dark: '#030712',
        },
        accent: {
          DEFAULT: '#2563EB',
          light: '#3B82F6',
          dark: '#1D4ED8',
        },
        success: {
          DEFAULT: '#22C55E',
          light: '#4ADE80',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FBBF24',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          dark: '#1F2937',
          card: '#111827',
        },
        muted: {
          DEFAULT: '#6B7280',
          dark: '#9CA3AF',
        },
        border: {
          DEFAULT: '#E5E7EB',
          dark: '#374151',
        }
      },
      fontFamily: {
        sans: ['System', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
