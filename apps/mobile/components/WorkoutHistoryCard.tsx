import { StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type WorkoutHistoryCardProps = { title: string; durationMinutes: number; dateLabel: string };

export function WorkoutHistoryCard({ title, durationMinutes, dateLabel }: WorkoutHistoryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.caption}>
          {dateLabel} · {durationMinutes} мин
        </Text>
      </View>
      <Text style={styles.status}>Завершено</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    padding: dimensions.cardPadding,
  },
  details: { flexGrow: 1, flexShrink: 1, gap: spacing.xs },
  title: { ...typography.body, fontWeight: '600', color: colors.text },
  caption: { ...typography.caption, color: colors.textSecondary },
  status: { ...typography.caption, fontWeight: '600', color: colors.primary },
});
