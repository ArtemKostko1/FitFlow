import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type ButtonProps = {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  onPress?: () => void;
  buttonRef?: Ref<ComponentRef<typeof View>>;
};

export function Button({
  label,
  variant = 'primary',
  disabled = false,
  onPress,
  buttonRef,
}: ButtonProps) {
  if (!onPress) {
    return (
      <View style={[styles.button, styles[variant], disabled && styles.disabled]}>
        <Text style={[styles.label, styles[`${variant}Label`], disabled && styles.disabledLabel]}>
          {label}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      ref={buttonRef}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles[variant], disabled && styles.disabled]}
    >
      <Text style={[styles.label, styles[`${variant}Label`], disabled && styles.disabledLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: dimensions.buttonHeight,
    borderRadius: dimensions.borderRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderColor: colors.primary },
  danger: { backgroundColor: colors.surface, borderColor: colors.error },
  disabled: { backgroundColor: colors.background, borderColor: colors.border },
  label: { ...typography.body, fontWeight: '600', textAlign: 'center' },
  primaryLabel: { color: colors.surface },
  secondaryLabel: { color: colors.primary },
  dangerLabel: { color: colors.error },
  disabledLabel: { color: colors.textSecondary },
});
