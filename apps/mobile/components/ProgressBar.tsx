import { StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type ProgressBarProps = { current: number; total: number };

export function ProgressBar({ current, total }: ProgressBarProps) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const safeCurrent = Number.isFinite(current) ? Math.min(Math.max(current, 0), safeTotal) : 0;
  const percent = safeTotal > 0 ? (safeCurrent / safeTotal) * 100 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.label}>Упражнение</Text>
        <Text style={styles.value}>
          {safeCurrent} из {safeTotal}
        </Text>
      </View>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel="Прогресс упражнений"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(percent),
          text: `${safeCurrent} из ${safeTotal}`,
        }}
      >
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: { ...typography.caption, color: colors.textSecondary, flexShrink: 1 },
  value: { ...typography.caption, color: colors.text, fontWeight: '600' },
  track: {
    height: dimensions.progressHeight,
    borderRadius: dimensions.progressHeight / 2,
    backgroundColor: colors.progressTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: dimensions.progressHeight / 2,
    backgroundColor: colors.primary,
  },
});
