import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme';

export type ProfileInfoCardProps = { label: string; value: string };

export function ProfileInfoCard({ label, value }: ProfileInfoCardProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { ...typography.caption, color: colors.textSecondary },
  value: { ...typography.body, color: colors.text },
});
