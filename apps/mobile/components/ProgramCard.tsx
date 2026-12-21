import { useRef, type ComponentRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';
import { Button } from './Button';

export type ProgramCardProps = {
  title: string;
  durationLabel: string;
  level: string;
  isFavorite: boolean;
  favoriteDisabled: boolean;
  onStart: (button: ComponentRef<typeof View> | null) => void;
  onToggleFavorite: () => void;
};

export function ProgramCard({
  title,
  durationLabel,
  level,
  isFavorite,
  favoriteDisabled,
  onStart,
  onToggleFavorite,
}: ProgramCardProps) {
  const startButtonRef = useRef<ComponentRef<typeof View>>(null);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Pressable
          onPress={onToggleFavorite}
          disabled={favoriteDisabled}
          accessibilityRole="button"
          accessibilityLabel={`${isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}: ${title}`}
          accessibilityState={{ selected: isFavorite, disabled: favoriteDisabled }}
          hitSlop={8}
        >
          <Image
            source={
              isFavorite
                ? require('../assets/programs/heart-filled.png')
                : require('../assets/programs/heart.png')
            }
            accessible={false}
            style={[styles.heart, isFavorite && styles.favorite]}
          />
        </Pressable>
      </View>
      <View style={styles.metadata}>
        <Image
          source={require('../assets/programs/clock.png')}
          accessible={false}
          style={styles.clock}
        />
        <Text style={styles.details}>
          {durationLabel} · {level}
        </Text>
      </View>
      <Button
        label="Начать"
        buttonRef={startButtonRef}
        onPress={() => onStart(startButtonRef.current)}
      />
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
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.subtitle, color: colors.text, flex: 1, flexShrink: 1 },
  heart: {
    width: dimensions.navigationIconSize,
    height: dimensions.navigationIconSize,
    tintColor: colors.textSecondary,
  },
  favorite: { tintColor: colors.primary },
  metadata: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  clock: {
    width: dimensions.programClockIconSize,
    height: dimensions.programClockIconSize,
    tintColor: colors.textSecondary,
  },
  details: { ...typography.caption, color: colors.textSecondary, flexShrink: 1 },
});
