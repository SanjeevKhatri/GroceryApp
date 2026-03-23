import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const colors = {
  light: {
    background: '#F2F2F7',
    surface: '#FFFFFF',
    surfaceSecondary: '#F9F9FB',
    text: '#1C1C1E',
    textSecondary: '#8E8E93',
    textTertiary: '#AEAEB2',
    primary: '#007AFF',
    primaryLight: '#E8F2FF',
    success: '#34C759',
    successLight: '#E8FAE8',
    warning: '#FF9500',
    warningLight: '#FFF3E0',
    danger: '#FF3B30',
    dangerLight: '#FFE8E6',
    border: '#E5E5EA',
    borderLight: '#F2F2F7',
    shadow: 'rgba(0,0,0,0.08)',
    overlay: 'rgba(0,0,0,0.4)',
    bought: '#C7C7CC',
  },
  dark: {
    background: '#000000',
    surface: '#1C1C1E',
    surfaceSecondary: '#2C2C2E',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    textTertiary: '#636366',
    primary: '#0A84FF',
    primaryLight: '#1A2A42',
    success: '#30D158',
    successLight: '#1A3A2A',
    warning: '#FF9F0A',
    warningLight: '#3A2A1A',
    danger: '#FF453A',
    dangerLight: '#3A1A1A',
    border: '#38383A',
    borderLight: '#2C2C2E',
    shadow: 'rgba(0,0,0,0.3)',
    overlay: 'rgba(0,0,0,0.6)',
    bought: '#48484A',
  },
};

export const typography = {
  largeTitle: { fontSize: 34, fontWeight: '700' as const, letterSpacing: 0.37 },
  title1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: 0.36 },
  title2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: 0.35 },
  title3: { fontSize: 20, fontWeight: '600' as const, letterSpacing: 0.38 },
  headline: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.41 },
  body: { fontSize: 17, fontWeight: '400' as const, letterSpacing: -0.41 },
  callout: { fontSize: 16, fontWeight: '400' as const, letterSpacing: -0.32 },
  subheadline: { fontSize: 15, fontWeight: '400' as const, letterSpacing: -0.24 },
  footnote: { fontSize: 13, fontWeight: '400' as const, letterSpacing: -0.08 },
  caption1: { fontSize: 12, fontWeight: '400' as const, letterSpacing: 0 },
  caption2: { fontSize: 11, fontWeight: '400' as const, letterSpacing: 0.07 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const screen = { width, height };

export type ThemeColors = typeof colors.light;

export const categories = [
  { key: 'Produce', icon: '🥬', color: '#34C759' },
  { key: 'Dairy', icon: '🥛', color: '#007AFF' },
  { key: 'Meat', icon: '🥩', color: '#FF3B30' },
  { key: 'Bakery', icon: '🍞', color: '#FF9500' },
  { key: 'Frozen', icon: '🧊', color: '#5AC8FA' },
  { key: 'Beverages', icon: '🥤', color: '#AF52DE' },
  { key: 'Snacks', icon: '🍿', color: '#FFCC02' },
  { key: 'Household', icon: '🏠', color: '#8E8E93' },
  { key: 'Personal Care', icon: '🧴', color: '#FF2D55' },
  { key: 'Other', icon: '📦', color: '#636366' },
];
