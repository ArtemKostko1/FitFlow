import { StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type InputPreviewProps = { label: string; placeholder: string };

export function InputPreview({ label, placeholder }: InputPreviewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.input}>
        <Text style={styles.placeholder}>{placeholder}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: { ...typography.body, color: colors.text },
  input: {
    minHeight: dimensions.inputHeight,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  placeholder: { ...typography.body, color: colors.textSecondary },
});
