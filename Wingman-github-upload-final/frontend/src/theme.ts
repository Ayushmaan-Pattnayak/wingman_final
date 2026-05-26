import { Platform, StyleSheet } from 'react-native';

// Dark editorial travel-mag palette — warm near-black + cream + sunset accents
export const colors = {
  bg: '#0E0B08',           // warm near-black
  bgSoft: '#14110D',
  surface: '#1A1612',       // card surface
  surface2: '#231D17',      // raised
  sheet: '#2A2219',
  ink: '#F5E9D3',           // cream (used as primary text on dark)
  primary: '#FF7A5C',       // terracotta — pops on dark
  primaryLight: '#3A2218',  // dark tinted primary for chip bg
  primaryDark: '#D55A3E',
  accent: '#F4B860',        // warm gold/amber
  sage: '#9CAF7A',          // olive-sage
  teal: '#5BA8A0',
  textPrimary: '#F5E9D3',
  textSecondary: '#B3A48C',
  textTertiary: '#6F6457',
  textInverse: '#0E0B08',
  border: '#2A241D',
  borderStrong: '#3A3127',
  success: '#9CAF7A',
  warning: '#F4B860',
  error: '#E97562',
};

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });
const sans = Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, -apple-system, sans-serif' });

export const typo = StyleSheet.create({
  display: { fontFamily: serif as any, fontSize: 44, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1.5, lineHeight: 48 },
  h1: { fontFamily: serif as any, fontSize: 34, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1, lineHeight: 40 },
  h2: { fontFamily: serif as any, fontSize: 26, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.5, lineHeight: 32 },
  h3: { fontFamily: serif as any, fontSize: 20, fontWeight: '700', color: colors.textPrimary, letterSpacing: -0.3, lineHeight: 26 },
  h4: { fontFamily: sans as any, fontSize: 17, fontWeight: '700', color: colors.textPrimary, lineHeight: 22 },
  body: { fontFamily: sans as any, fontSize: 15, color: colors.textPrimary, lineHeight: 22 },
  bodyMuted: { fontFamily: sans as any, fontSize: 15, color: colors.textSecondary, lineHeight: 22 },
  small: { fontFamily: sans as any, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  eyebrow: { fontFamily: sans as any, fontSize: 11, fontWeight: '800', letterSpacing: 2.4, color: colors.primary, textTransform: 'uppercase' },
  caption: { fontFamily: sans as any, fontSize: 11, fontWeight: '700', letterSpacing: 1.6, color: colors.textTertiary, textTransform: 'uppercase' },
});

export const shadow = {
  card: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 16, elevation: 4 },
  primary: { shadowColor: '#FF7A5C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 6 },
  lift: { shadowColor: '#000', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.55, shadowRadius: 28, elevation: 8 },
};

export const gradients = {
  sunset: ['#F4B860', '#FF7A5C', '#D55A3E'] as const,
  dusk: ['#1A1612', '#0E0B08'] as const,
  overlay: ['rgba(14,11,8,0)', 'rgba(14,11,8,0.55)', 'rgba(14,11,8,0.95)'] as const,
};
