import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type RepetitionCounterProps = {
  repetitions: number;
  estimatedDurationMinutes: number;
  onIncrement?: () => void;
  onDecrement?: () => void;
};

export function RepetitionCounter({
  repetitions,
  estimatedDurationMinutes,
  onIncrement,
  onDecrement,
}: RepetitionCounterProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Повторения</Text>
      <View style={styles.controls}>
        {onDecrement ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Уменьшить количество повторений"
            onPress={onDecrement}
            style={styles.control}
          >
            <Text style={styles.symbol}>−</Text>
          </Pressable>
        ) : (
          <View
            style={styles.control}
            accessible
            accessibilityLabel="Уменьшение повторений недоступно"
          >
            <Text style={styles.symbol}>−</Text>
          </View>
        )}
        <Text style={styles.count}>{repetitions}</Text>
        {onIncrement ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Увеличить количество повторений"
            onPress={onIncrement}
            style={styles.control}
          >
            <Text style={styles.symbol}>+</Text>
          </Pressable>
        ) : (
          <View
            style={styles.control}
            accessible
            accessibilityLabel="Увеличение повторений недоступно"
          >
            <Text style={styles.symbol}>+</Text>
          </View>
        )}
      </View>
      <View style={styles.duration}>
        <Text style={styles.durationLabel}>Примерная длительность</Text>
        <Text style={styles.durationValue}>{estimatedDurationMinutes} мин</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  control: {
    width: dimensions.buttonHeight,
    height: dimensions.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
  },
  symbol: { ...typography.heading, color: colors.text },
  count: { ...typography.heading, color: colors.text, textAlign: 'center' },
  duration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  durationLabel: { ...typography.caption, color: colors.textSecondary, flexShrink: 1 },
  durationValue: { ...typography.caption, color: colors.text, fontWeight: '600' },
});
