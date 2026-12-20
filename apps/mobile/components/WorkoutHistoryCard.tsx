import { StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';
import type { Workout } from '../types/workout';
import { secondsLabel } from '../utils/workout';

export type WorkoutHistoryCardProps = {
  title: string;
  durationSeconds: number;
  dateLabel: string;
  calories: number;
  status: Workout['status'];
  exercises: Workout['exercises'];
};

export function WorkoutHistoryCard({
  title,
  durationSeconds,
  dateLabel,
  calories,
  status,
  exercises,
}: WorkoutHistoryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.caption}>
          {dateLabel} · {Math.floor(durationSeconds / 60)} мин {durationSeconds % 60} сек ·{' '}
          {calories} ккал
        </Text>
      </View>
      <Text style={styles.status}>
        {status === 'completed' ? 'Завершена' : 'Завершена досрочно'}
      </Text>
      <View style={styles.exerciseList}>
        {exercises.map((exercise) => (
          <View key={exercise.exerciseId}>
            <Text style={styles.caption}>
              {exercise.title}:{' '}
              {exercise.status === 'not_started'
                ? `не начато · план: ${exercise.repetitions} повторений`
                : exercise.status === 'incomplete'
                  ? `не завершено · план: ${exercise.repetitions} повторений`
                  : `${exercise.repetitions} повторений`}{' '}
              · {secondsLabel(exercise.durationSeconds)}
            </Text>
            {exercise.restSeconds !== null && (
              <Text style={styles.caption}>Отдых: {secondsLabel(exercise.restSeconds)}</Text>
            )}
          </View>
        ))}
      </View>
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
  exerciseList: { width: '100%', gap: spacing.sm },
  details: { flexGrow: 1, flexShrink: 1, gap: spacing.xs },
  title: { ...typography.body, fontWeight: '600', color: colors.text },
  caption: { ...typography.caption, color: colors.textSecondary },
  status: { ...typography.caption, fontWeight: '600', color: colors.primary },
});
