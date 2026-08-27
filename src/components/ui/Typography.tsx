import React, { memo } from 'react';
import { Text, TextStyle, TextProps } from 'react-native';
import { FONTS, COLORS } from '@constants/theme';

interface TypographyProps extends TextProps {
  variant?: keyof typeof FONTS;
  color?: string;
  children: React.ReactNode;
  style?: TextStyle;
}

export const Typography = memo(({
  variant = 'regular',
  color = COLORS.textLightMode,
  children,
  style,
  ...props
}: TypographyProps) => {
  return (
    <Text style={[FONTS[variant], { color }, style]} {...props}>
      {children}
    </Text>
  );
});