import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				brasika: ['"Brasika Display"', 'serif']
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				brand: {
					DEFAULT: 'hsl(var(--brand))',
					dark: 'hsl(var(--brand-dark))'
				},
				peach: 'hsl(var(--peach))',
				apricot: 'hsl(var(--apricot))',
				rosegold: {
					DEFAULT: 'hsl(var(--rosegold))',
					light: 'hsl(var(--rosegold-light))'
				},
				gold: 'hsl(var(--gold))',
				cream: 'hsl(var(--cream))',
				warm: 'hsl(var(--warm))',
				'on-image': 'hsl(var(--on-image))',
				scrim: 'hsl(var(--scrim))'
			},
			backgroundImage: {
				'brand': 'var(--gradient-brand)',
				'section': 'var(--gradient-section)'
			},
			boxShadow: {
				soft: 'var(--shadow-soft)',
				glow: 'var(--shadow-glow)',
				elegant: 'var(--shadow-elegant)'
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'stamp-in': {
					'0%': { transform: 'translateY(-26px) scale(2.5) rotate(calc(var(--stamp-tilt, 0deg) + var(--stamp-swing, -18deg)))', opacity: '0' },
					'40%': { transform: 'translateY(0) scale(0.8) rotate(var(--stamp-tilt, 0deg))', opacity: '1' },
					'60%': { transform: 'translateY(0) scale(1.14) rotate(var(--stamp-tilt, 0deg))' },
					'80%': { transform: 'translateY(0) scale(0.96) rotate(var(--stamp-tilt, 0deg))' },
					'100%': { transform: 'translateY(0) scale(1) rotate(var(--stamp-tilt, 0deg))', opacity: '1' }
				},
				'stamp-ring': {
					'0%': { transform: 'scale(0.7)', opacity: '0.9' },
					'100%': { transform: 'scale(2.5)', opacity: '0' }
				},
				'stamp-glow': {
					'0%': { transform: 'scale(0.6)', opacity: '0' },
					'35%': { transform: 'scale(1.5)', opacity: '0.95' },
					'100%': { transform: 'scale(1.05)', opacity: '0.5' }
				},
				'stamp-spark': {
					'0%': { transform: 'rotate(var(--spark-angle)) translateY(-8px) scale(0.3)', opacity: '0' },
					'25%': { transform: 'rotate(var(--spark-angle)) translateY(calc(var(--spark-distance, 44px) * -0.55)) scale(1.2)', opacity: '1' },
					'100%': { transform: 'rotate(var(--spark-angle)) translateY(calc(var(--spark-distance, 44px) * -1)) scale(0)', opacity: '0' }
				},
				'card-pop': {
					'0%, 100%': { transform: 'translateY(0) scale(1)' },
					'25%': { transform: 'translateY(4px) scale(0.975)' },
					'60%': { transform: 'translateY(-2px) scale(1.025)' }
				},
				'card-glow': {
					'0%, 100%': { opacity: '0' },
					'35%': { opacity: '0.75' }
				},
				'card-flash': {
					'0%': { transform: 'translateX(-130%) skewX(-18deg)', opacity: '1' },
					'100%': { transform: 'translateX(330%) skewX(-18deg)', opacity: '0' }
				},
				'slot-shimmer': {
					'0%, 100%': { transform: 'scale(1)' },
					'45%': { transform: 'scale(1.14)' }
				},
				'slot-glint': {
					'0%, 100%': { opacity: '0' },
					'45%': { opacity: '1' }
				},
				'sheen': {
					'0%': { transform: 'translateX(-130%) skewX(-18deg)' },
					'55%, 100%': { transform: 'translateX(230%) skewX(-18deg)' }
				},
				'rise-in': {
					'0%': { transform: 'translateY(16px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				'glow-pulse': {
					'0%, 100%': { opacity: '0.55' },
					'50%': { opacity: '1' }
				},
				'drift': {
					'0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
					'50%': { transform: 'translate3d(4%, -6%, 0) scale(1.12)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'stamp-in': 'stamp-in 0.75s cubic-bezier(0.3, 0, 0.3, 1) both',
				'stamp-ring': 'stamp-ring 0.8s ease-out 0.3s both',
				'stamp-glow': 'stamp-glow 1.3s ease-out 0.3s both',
				'stamp-spark': 'stamp-spark 0.75s ease-out both',
				'card-pop': 'card-pop 0.6s cubic-bezier(0.3, 0, 0.3, 1) 0.3s',
				'card-glow': 'card-glow 1.3s ease-out 0.3s both',
				'card-flash': 'card-flash 0.9s ease-out 0.4s both',
				'slot-shimmer': 'slot-shimmer 0.6s ease-in-out both',
				'slot-glint': 'slot-glint 0.6s ease-in-out both',
				'sheen': 'sheen 5.5s ease-in-out infinite',
				'rise-in': 'rise-in 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both',
				'glow-pulse': 'glow-pulse 2.4s ease-in-out infinite',
				'drift': 'drift 14s ease-in-out infinite'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
