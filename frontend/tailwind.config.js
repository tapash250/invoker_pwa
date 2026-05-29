
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { primary: '#F5EDE4', card: '#FFFFFF', elevated: '#FAF6F1', sidebar: '#1E1E2E' },
        accent: { violet: '#8B5CF6', pink: '#EC4899', orange: '#F97316', amber: '#FBBF24' },
        status: { paid: '#22C55E', due: '#EF4444', pending: '#F59E0B' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'page-enter': 'pageEnter 0.25s cubic-bezier(0.4,0,0.2,1) both',
        'page-exit': 'pageExit 0.2s ease-in both',
        'panel-open': 'panelOpen 0.25s cubic-bezier(0.4,0,0.2,1) both',
        'shimmer': 'shimmer 0.6s ease-out',
        'pulse-glow': 'pulseGlow 2s infinite',
        'toast-in': 'toastSlideIn 0.3s cubic-bezier(0.4,0,0.2,1) both',
        'check': 'checkScale 0.4s cubic-bezier(0.68,-0.55,0.265,1.55) both',
        'confetti': 'confettiFall 1s ease-out forwards'
      },
      keyframes: {
        pageEnter: { '0%': { opacity: '0', transform: 'translateX(20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        pageExit: { '0%': { opacity: '1', transform: 'translateX(0)' }, '100%': { opacity: '0', transform: 'translateX(-20px)' } },
        panelOpen: { '0%': { opacity: '0', transform: 'scale(0.95) translateY(-8px)' }, '100%': { opacity: '1', transform: 'scale(1) translateY(0)' } },
        shimmer: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(100%)' } },
        pulseGlow: { '0%,100%': { boxShadow: '0 0 12px rgba(139,92,246,0.3)' }, '50%': { boxShadow: '0 0 24px rgba(139,92,246,0.5)' } },
        toastSlideIn: { '0%': { opacity: '0', transform: 'translateY(-100%)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        checkScale: { '0%': { transform: 'scale(0)', opacity: '0' }, '60%': { transform: 'scale(1.1)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        confettiFall: { '0%': { opacity: '1', transform: 'translate(0) rotate(0)' }, '100%': { opacity: '0', transform: 'translate(var(--tx), var(--ty)) rotate(var(--rot))' } }
      }
    }
  },
  plugins: []
}
