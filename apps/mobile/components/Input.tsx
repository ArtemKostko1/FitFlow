import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export interface InputProps extends TextInputProps {
  label: string;
}

export function Input({
  label,
  style,
  accessibilityLabel,
  placeholderTextColor,
  ...props
}: InputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={placeholderTextColor ?? colors.textSecondary}
        style={[styles.input, style]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: { ...typography.body, color: colors.text },
  input: {
    ...typography.body,
    minHeight: dimensions.inputHeight,
    backgroundColor: colors.surface,
    color: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
