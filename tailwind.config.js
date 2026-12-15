/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        brass: {
          DEFAULT: '#1D4ED8',
          soft: '#DBEAFE',
          deep: '#1E40AF',
        },
        terracotta: {
          DEFAULT: '#1D4ED8',
          soft: '#DBEAFE',
          deep: '#1E40AF',
        },
        leaf: {
          DEFAULT: '#2D5A36',
          soft: '#E4EFE6',
        },
        ferrari: {
          DEFAULT: '#1D4ED8',
          deep: '#1E40AF',
        },
        tawa: '#191613',
        cotton: '#FAF6EE',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Noto Sans Telugu"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', '"Noto Sans Telugu"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        telugu: ['"Noto Sans Telugu"', '"Public Sans"', 'sans-serif'],
      },
      transitionTimingFunction: {
        'ease-out-expo': 'var(--ease-out)',
        'ease-drawer': 'var(--ease-drawer)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
