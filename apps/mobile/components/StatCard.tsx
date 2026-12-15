import { StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type StatCardProps = { label: string; value: string; variant?: 'default' | 'accent' };

export function StatCard({ label, value, variant = 'default' }: StatCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, variant === 'accent' && styles.accent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    padding: dimensions.cardPadding,
    gap: spacing.sm,
  },
  label: { ...typography.caption, color: colors.textSecondary },
  value: { ...typography.subtitle, color: colors.text },
  accent: { ...typography.heading },
});
