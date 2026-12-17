import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import {
  AdaptiveContent,
  NavigationBar,
  ScreenContainer,
  StatCard,
  WorkoutHistoryCard,
} from '../components';
import { workoutHistory, workoutStatistics } from '../data/progress';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

export function ProgressScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Progress" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <AdaptiveContent contentContainerStyle={styles.content}>
        <Text style={styles.heading}>За эту неделю</Text>
        <StatCard
          label="Калории за неделю"
          value={`${workoutStatistics.weeklyCalories} ккал`}
          variant="accent"
        />
        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <StatCard label="Тренировки" value={`${workoutStatistics.workoutCount}`} />
          </View>
          <View style={styles.summaryItem}>
            <StatCard label="Общее время" value={`${workoutStatistics.totalMinutes} мин`} />
          </View>
        </View>
        <Text style={styles.historyHeading}>История тренировок</Text>
        <View style={styles.history}>
          {workoutHistory.map((workout) => (
            <WorkoutHistoryCard
              key={workout.id}
              title={workout.title}
              durationMinutes={workout.durationMinutes}
              dateLabel={workout.dateLabel}
            />
          ))}
        </View>
      </AdaptiveContent>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.lg, gap: spacing.sm },
  heading: { ...typography.subtitle, color: colors.text },
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  summaryItem: { flexGrow: 1, flexBasis: 0, minWidth: dimensions.navigationHeight },
  historyHeading: { ...typography.subtitle, color: colors.text, marginTop: spacing.sm },
  history: { gap: spacing.sm },
});
