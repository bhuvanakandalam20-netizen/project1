/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050814',
          900: '#0A0F24',
          850: '#0E1530',
          800: '#131C3E',
          700: '#1E2A55',
        },
        brand: {
          purple: '#8B5CF6',
          violet: '#7C3AED',
          indigo: '#6366F1',
          cyan: '#06B6D4',
          pink: '#EC4899',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(139, 92, 246, 0.45)',
        'glow-sm': '0 0 20px -6px rgba(139, 92, 246, 0.4)',
        card: '0 10px 40px -15px rgba(2, 6, 23, 0.7)',
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(600px circle at 50% 0%, rgba(139, 92, 246, 0.22), transparent 60%)',
        'brand-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 50%, #06B6D4 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
