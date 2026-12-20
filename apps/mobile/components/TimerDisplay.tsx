import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '../theme';

export type TimerDisplayProps = { seconds: number; overtime?: boolean; label?: string };

export function TimerDisplay({
  seconds,
  overtime = false,
  label = 'Упражнение',
}: TimerDisplayProps) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safeSeconds / 60)
    .toString()
    .padStart(2, '0');
  const remainder = (safeSeconds % 60).toString().padStart(2, '0');

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {overtime ? `${label}: дополнительное время` : `${label}: осталось времени`}
      </Text>
      <Text style={[styles.time, overtime && styles.overtime]}>
        {overtime ? '+' : ''}
        {minutes}:{remainder}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.sm },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  overtime: { color: colors.error },
  time: {
    ...typography.timer,
    color: colors.text,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
});
