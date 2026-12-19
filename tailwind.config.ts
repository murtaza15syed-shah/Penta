import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        // PENTA brand palette
        navy: {
          50: '#EEF3F9',
          100: '#D8E2EE',
          200: '#B3C5DD',
          300: '#8AA3C4',
          400: '#5F7CA6',
          500: '#3D5C85',
          600: '#2A4A70',
          700: '#12345A',
          800: '#0E2947',
          900: '#0A1D33',
          950: '#061220',
          DEFAULT: '#12345A',
        },
        gold: {
          50: '#FDF8EE',
          100: '#FAEECF',
          200: '#F4DC9E',
          300: '#ECC56A',
          400: '#E2B04E',
          500: '#D9A441',
          600: '#B9862F',
          700: '#936826',
          800: '#755322',
          900: '#5E431E',
          DEFAULT: '#D9A441',
        },
        offwhite: '#F4F7FB',
        charcoal: '#202B38',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'icon-shake': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)' },
          '15%': { transform: 'translate3d(-3px, -2px, 0) rotate(-9deg) scale(1.1)' },
          '30%': { transform: 'translate3d(3px, -2px, 0) rotate(9deg) scale(1.1)' },
          '45%': { transform: 'translate3d(-2.5px, -1px, 0) rotate(-6deg) scale(1.07)' },
          '60%': { transform: 'translate3d(2.5px, -1px, 0) rotate(6deg) scale(1.07)' },
          '75%': { transform: 'translate3d(-1.5px, 0, 0) rotate(-3deg) scale(1.03)' },
        },
      },
      animation: {
        marquee: 'marquee var(--marquee-duration, 30s) linear infinite',
        'fade-up': 'fade-up 0.6s ease-out both',
        'icon-shake': 'icon-shake 0.48s cubic-bezier(0.36, 0.07, 0.19, 0.97) both',
      },
    },
  },
  plugins: [],
};
export default config;
