/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C4CF1',
          50: '#F0EDFE',
          100: '#E0DAFE',
          200: '#C2B5FD',
          300: '#A390FC',
          400: '#856BFB',
          500: '#6C4CF1',
          600: '#5538D4',
          700: '#4129A8',
          800: '#2D1C7C',
          900: '#190F50',
        },
        secondary: '#8B5CF6',
        success: '#22C55E',
        danger: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
        bg: '#F5F3FF',
        card: '#FFFFFF',
        border: '#E5E7EB',
        sidebar: {
          bg: '#FFFFFF',
          text: '#374151',
          active: '#6C4CF1',
          'active-bg': '#F0EDFE',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px 0 rgba(108,76,241,0.12)',
        dropdown: '0 10px 40px -8px rgba(0,0,0,0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideIn: { from: { transform: 'translateY(8px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}
