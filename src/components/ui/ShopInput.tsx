import React, { memo } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '@constants/theme';
import { Typography } from './Typography';

interface ShopInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
}

export const ShopInput = memo(({
  value,
  onChangeText,
  placeholder,
  label,
  error,
}: ShopInputProps) => {
  return (
    <View style={styles.container}>
      {label && <Typography variant="subtitle" style={styles.label}>{label}</Typography>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSub}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error && <Typography variant="subtitle" color={COLORS.error}>{error}</Typography>}
    </View>
  );
});

const styles = StyleSheet.create({
  container: { marginVertical: 6 },
  label: { marginBottom: 4 },
  input: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: SIZES.md,
    color: COLORS.textLightMode,
  },
  inputError: { borderColor: COLORS.error },
});