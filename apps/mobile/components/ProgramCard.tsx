import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';
import { Button } from './Button';

export type ProgramCardProps = {
  title: string;
  durationMinutes: number;
  level: string;
  isFavorite: boolean;
  onStart?: () => void;
};

export function ProgramCard({
  title,
  durationMinutes,
  level,
  isFavorite,
  onStart,
}: ProgramCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Image
          source={
            isFavorite
              ? require('../assets/programs/heart-filled.png')
              : require('../assets/programs/heart.png')
          }
          accessibilityLabel={isFavorite ? 'В избранном' : 'Не в избранном'}
          style={[styles.heart, isFavorite && styles.favorite]}
        />
      </View>
      <View style={styles.metadata}>
        <Image
          source={require('../assets/programs/clock.png')}
          accessible={false}
          style={styles.clock}
        />
        <Text style={styles.details}>
          {durationMinutes} мин · {level}
        </Text>
      </View>
      <Button label="Начать" onPress={onStart} />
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
