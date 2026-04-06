import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const colors = {
  // Dark theme (primary)
  bg: '#0f0f0f',
  surface: '#1a1a1a',
  surfaceElevated: '#2a2a2a',
  surfaceHighlight: '#333333',

  text: '#ececec',
  textSecondary: '#a0a0a0',
  textMuted: '#666666',

  teal: '#2dd4a8',
  tealDim: 'rgba(45, 212, 168, 0.55)',
  tealFaint: 'rgba(45, 212, 168, 0.25)',
  tealGlow: 'rgba(45, 212, 168, 0.15)',

  accent: '#6c63ff',
  accentDim: 'rgba(108, 99, 255, 0.3)',

  pink: '#ff6b9d',
  pinkDim: 'rgba(255, 107, 157, 0.55)',
  pinkFaint: 'rgba(255, 107, 157, 0.25)',

  error: '#ff4444',
  warning: '#ffaa00',
  success: '#2dd4a8',

  // MEA Grid
  meaReserved: '#1a1a1a',
  meaInactive: '#2a2a2a',
  meaHotA: '#2dd4a8',     // Machine A - teal
  meaWarmA: 'rgba(45, 212, 168, 0.55)',
  meaCoolA: 'rgba(45, 212, 168, 0.25)',
  meaHotB: '#ff6b9d',     // Machine B - pink
  meaWarmB: 'rgba(255, 107, 157, 0.55)',
  meaCoolB: 'rgba(255, 107, 157, 0.25)',

  // Overlays
  overlay: 'rgba(0, 0, 0, 0.7)',
  shimmer: 'rgba(255, 255, 255, 0.05)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const borderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const typography = {
  fontFamily: Platform.select({
    ios: 'JetBrainsMono-Regular',
    android: 'JetBrainsMono-Regular',
    default: 'monospace',
  }),
  fontFamilyBold: Platform.select({
    ios: 'JetBrainsMono-Bold',
    android: 'JetBrainsMono-Bold',
    default: 'monospace',
  }),
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 22,
    title: 28,
  },
} as const;

export const layout = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  maxContentWidth: 600,
  tabBarHeight: Platform.select({ ios: 85, default: 65 }),
  headerHeight: Platform.select({ ios: 44, default: 56 }),
} as const;

// MEA Grid constants
export const MEA_GRID_SIZE = 8;
export const MEA_TOTAL_CHANNELS = 64;
export const MEA_USABLE_CHANNELS = 59;
export const MEA_RESERVED_CHANNELS = [0, 4, 7, 56, 63];
export const INTENSITY_HOT_THRESHOLD = 0.7;
export const INTENSITY_WARM_THRESHOLD = 0.35;
