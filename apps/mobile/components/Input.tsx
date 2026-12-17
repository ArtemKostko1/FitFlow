import { StyleSheet, TextInput } from 'react-native';
import type { TextInputProps } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';
import { FormField } from './FormField';

export interface InputProps extends TextInputProps {
  label: string;
  error?: string;
}

export function Input({
  label,
  error,
  style,
  accessibilityLabel,
  accessibilityHint,
  placeholderTextColor,
  ...props
}: InputProps) {
  return (
    <FormField label={label} error={error}>
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={[accessibilityHint, error].filter(Boolean).join(' ') || undefined}
        placeholderTextColor={placeholderTextColor ?? colors.textSecondary}
        style={[styles.input, style]}
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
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
