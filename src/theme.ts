import { extendTheme, type ThemeConfig } from '@chakra-ui/react';

const config: ThemeConfig = {
	initialColorMode: 'system',
	useSystemColorMode: false,
};

/** Light = ivory parchment, dark = green card table */
export const THEME_COLOR = { light: '#F2E8D5', dark: '#0F2A22' };

const semanticTokens = {
	colors: {
		bg: { default: THEME_COLOR.light, _dark: THEME_COLOR.dark },
		surface: { default: '#EADDC3', _dark: '#16362C' },
		surfaceRaised: { default: '#E2D3B5', _dark: '#1C3D32' },
		border: { default: '#D2C09C', _dark: '#2C5446' },
		text: { default: '#2B2118', _dark: '#F3EBD8' },
		textMuted: { default: '#6E5E49', _dark: '#A8B8A8' },
		accent: { default: '#9E2A2B', _dark: '#C9A24B' },
		accentHover: { default: '#86211F', _dark: '#B48F3E' },
		onAccent: { default: '#FFFDF7', _dark: '#1A1A1A' },
		health: { default: '#9E2A2B', _dark: '#E5484D' },
		cardFace: { default: '#FFFDF7', _dark: '#F3EBD8' },
		suitRed: { default: '#B3292B', _dark: '#C8343A' },
		suitBlack: { default: '#2B2118', _dark: '#1A1A1A' },
		chipDrawBg: { default: '#F1DDAF', _dark: '#3A2E12' },
		chipDrawText: { default: '#6B4A0E', _dark: '#E9C46A' },
		chipHealBg: { default: '#F0CFCB', _dark: '#3B1A1C' },
		chipHealText: { default: '#7A1F20', _dark: '#F2A3A6' },
		danger: { default: '#B3292B', _dark: '#E5484D' },
	},
};

const fonts = {
	heading: `'Cinzel', Georgia, serif`,
	body: `'Inter', system-ui, sans-serif`,
};

const styles = {
	global: {
		'html, body, #root': { minHeight: '100%', bg: 'bg' },
		body: {
			bg: 'bg',
			color: 'text',
			overscrollBehavior: 'none',
			WebkitTapHighlightColor: 'transparent',
			fontFeatureSettings: '"tnum"',
		},
		'button, [role="button"]': { userSelect: 'none', touchAction: 'manipulation' },
	},
};

const Button = {
	baseStyle: { borderRadius: '14px', fontWeight: 600, _focusVisible: { boxShadow: '0 0 0 3px var(--chakra-colors-accent)' } },
	sizes: { lg: { h: '56px', fontSize: 'md', px: 5 }, md: { h: '48px', fontSize: 'md', px: 4 } },
	variants: {
		solid: {
			bg: 'accent',
			color: 'onAccent',
			_hover: { bg: 'accentHover', _disabled: { bg: 'accent' } },
			_active: { bg: 'accentHover', transform: 'scale(0.98)' },
		},
		soft: {
			bg: 'surfaceRaised',
			color: 'text',
			_hover: { bg: 'border' },
			_active: { bg: 'border', transform: 'scale(0.98)' },
		},
		card: {
			bg: 'cardFace',
			border: '1px solid',
			borderColor: 'border',
			fontFamily: 'heading',
			fontWeight: 700,
			_active: { transform: 'scale(0.96)' },
			_pressed: { bg: 'accent', color: 'onAccent', borderColor: 'accent' },
			_disabled: { opacity: 0.35 },
		},
		chip: {
			h: 'auto',
			minH: '44px',
			px: 3,
			bg: 'surface',
			color: 'text',
			border: '1px solid',
			borderColor: 'border',
			fontWeight: 500,
			_pressed: { bg: 'accent', color: 'onAccent', borderColor: 'accent' },
			_active: { transform: 'scale(0.97)' },
		},
	},
	defaultProps: { size: 'lg', variant: 'solid' },
};

const Heading = { baseStyle: { fontWeight: 700, letterSpacing: '0.04em', color: 'text' } };

const Drawer = {
	baseStyle: {
		dialog: { bg: 'bg', color: 'text', borderTopRadius: '24px', pb: 'env(safe-area-inset-bottom)' },
		overlay: { bg: 'blackAlpha.600' },
	},
};

const Modal = { baseStyle: { dialog: { bg: 'bg', color: 'text', borderRadius: '20px', mx: 4 } } };

const Switch = {
	baseStyle: { track: { bg: 'border', _checked: { bg: 'accent' } }, thumb: { bg: 'cardFace' } },
	defaultProps: { size: 'lg' },
};

const theme = extendTheme({
	config,
	semanticTokens,
	fonts,
	styles,
	components: { Button, Heading, Drawer, Modal, Switch },
});

export default theme;
