/** @type {import('tailwindcss').Config} */
// Colours come from public/assets/tokens.css (rgb channels), so the app and the static
// pages share one palette and Tailwind's /<alpha> modifiers still work.
const token = (name) => `rgb(var(--ol-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        void: token('void'),
        base: token('base'),
        surface: token('surface'),
        raised: token('raised'),
        line: token('line'),
        'line-strong': token('line-strong'),
        ink: token('ink'),
        'ink-2': token('ink-2'),
        'ink-3': token('ink-3'),
        accent: { DEFAULT: token('accent'), hi: token('accent-hi'), ink: token('accent-ink') },
        ok: token('ok'),
        warn: token('warn'),
        danger: token('danger'),
        sim: token('sim'),
        info: token('info')
      },
      fontFamily: {
        display: ['var(--ol-font-display)'],
        sans: ['var(--ol-font-ui)'],
        mono: ['var(--ol-font-mono)']
      },
      borderRadius: {
        sm: 'var(--ol-radius-sm)',
        DEFAULT: 'var(--ol-radius)',
        lg: 'var(--ol-radius-lg)'
      },
      boxShadow: {
        panel: 'var(--ol-shadow)',
        glow: 'var(--ol-glow)'
      },
      transitionTimingFunction: { out: 'var(--ol-ease)' },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'rise-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        'scale-in': { from: { opacity: '0', transform: 'translateY(6px) scale(0.985)' }, to: { opacity: '1', transform: 'none' } },
        'slide-in-right': { from: { opacity: '0', transform: 'translateX(16px)' }, to: { opacity: '1', transform: 'none' } },
        'slide-in-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        tick: { from: { opacity: '0', transform: 'translateY(40%)' }, to: { opacity: '1', transform: 'none' } }
      },
      animation: {
        'fade-in': 'fade-in var(--ol-dur) var(--ol-ease) both',
        'rise-in': 'rise-in var(--ol-dur-slow) var(--ol-ease) both',
        'scale-in': 'scale-in var(--ol-dur) var(--ol-ease) both',
        'slide-in-right': 'slide-in-right var(--ol-dur) var(--ol-ease) both',
        'slide-in-up': 'slide-in-up var(--ol-dur) var(--ol-ease) both',
        tick: 'tick var(--ol-dur) var(--ol-ease) both'
      }
    }
  },
  plugins: []
};
