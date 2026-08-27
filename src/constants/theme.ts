export const COLORS = {
  primary: '#0F766E',
  secondary: '#F59E0B',
  backgroundLight: '#F0FDFA',
  backgroundDark: '#042F2E',
  surfaceLight: '#FFFFFF',
  surfaceDark: '#0B4F4A',
  textLightMode: '#134E4A',
  textDarkMode: '#F0FDFA',
  textSub: '#5F7A77',
  border: '#CCFBF1',
  error: '#DC2626',
  success: '#16A34A',
};

export const SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
};

export const FONTS = {
  regular: { fontSize: SIZES.md, fontWeight: '400' as const },
  bold: { fontSize: SIZES.md, fontWeight: '700' as const },
  title: { fontSize: SIZES.xl, fontWeight: '700' as const },
  subtitle: { fontSize: SIZES.sm, fontWeight: '400' as const },
};