import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';
import { sanitizeRepetitionDraft } from '../utils/repetitions';

export type RepetitionCounterProps = {
  repetitions: number;
  disabled?: boolean;
  estimatedDurationSeconds: number;
  onCommit: (draft: string) => void;
  onDraftChange?: (draft: string | null) => void;
  onAdjust: (delta: number, draft: string | null) => void;
};

export function RepetitionCounter({
  repetitions,
  disabled = false,
  estimatedDurationSeconds,
  onCommit,
  onAdjust,
  onDraftChange,
}: RepetitionCounterProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const draftRef = useRef<string | null>(null);
  const updateDraft = (value: string | null) => {
    draftRef.current = value;
    onDraftChange?.(value);
    setDraft(value);
  };
  const adjust = (delta: number) => {
    onAdjust(delta, draftRef.current);
    updateDraft(null);
  };
  const minutes = Math.floor(estimatedDurationSeconds / 60);
  const seconds = estimatedDurationSeconds % 60;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Повторения</Text>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Уменьшить количество повторений"
          disabled={disabled}
          accessibilityState={{ disabled }}
          onPress={() => adjust(-1)}
          style={styles.control}
        >
          <Text style={styles.symbol}>−</Text>
        </Pressable>
        <TextInput
          accessibilityLabel="Количество повторений"
          editable={!disabled}
          keyboardType="number-pad"
          value={draft ?? String(repetitions)}
          onChangeText={(value) => updateDraft(sanitizeRepetitionDraft(value))}
          onBlur={() => {
            if (draftRef.current !== null) onCommit(draftRef.current);
            updateDraft(null);
          }}
          style={styles.count}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Увеличить количество повторений"
          disabled={disabled}
          accessibilityState={{ disabled }}
          onPress={() => adjust(1)}
          style={styles.control}
        >
          <Text style={styles.symbol}>+</Text>
        </Pressable>
      </View>
      <View style={styles.duration}>
        <Text style={styles.durationLabel}>Расчётное время подхода</Text>
        <Text style={styles.durationValue}>
          {minutes > 0 ? `${minutes} мин ${seconds} с` : `${seconds} с`}
        </Text>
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
  count: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
    width: 60,
    minWidth: 60,
    flexShrink: 1,
  },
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
