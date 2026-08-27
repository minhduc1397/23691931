import React, { memo } from 'react';
import { Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '@constants/theme';
import { Typography } from './Typography';

interface ShopButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  isLoading?: boolean;
  disabled?: boolean;
}

export const ShopButton = memo(({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
}: ShopButtonProps) => {
  const isOutline = variant === 'outline';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      style={({ pressed }) => [
        styles.button,
        isOutline ? styles.btnOutline : styles.btnPrimary,
        (disabled || isLoading) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={isOutline ? COLORS.primary : COLORS.surfaceLight} />
      ) : (
        <Typography
          variant="bold"
          color={isOutline ? COLORS.primary : COLORS.surfaceLight}
        >
          {title}
        </Typography>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: { backgroundColor: COLORS.primary },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
});