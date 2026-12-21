import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import {
  AdaptiveContent,
  Button,
  NavigationBar,
  ScreenContainer,
  StatCard,
  WorkoutHistoryCard,
} from '../components';
import { useUser } from '../context/UserContext';
import { useFetch } from '../hooks/useFetch';

import type { WeeklyStatistics } from '../types/progress';
import type { Workout } from '../types/workout';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

const weekdays = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
];

export function ProgressScreen({ navigation }: Props) {
  const { user } = useUser();
  const query = `userKey=${encodeURIComponent(user?.email ?? '')}`;
  const { data, loading, error, retry } = useFetch<Workout[]>(`/api/workouts?${query}`);
  const {
    data: weekly,
    loading: weeklyLoading,
    error: weeklyError,
    retry: retryWeekly,
  } = useFetch<WeeklyStatistics>(`/api/stats/weekly?${query}`);
  useFocusEffect(
    useCallback(() => {
      retry();
      retryWeekly();
    }, [retry, retryWeekly]),
  );
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Progress" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <AdaptiveContent contentContainerStyle={styles.content}>
        <Text style={styles.heading}>За эту неделю</Text>
        {weeklyLoading && <ActivityIndicator color={colors.primary} />}
        {weeklyError && (
          <>
            <Text style={styles.empty}>{weeklyError}</Text>
            <Button label="Повторить загрузку статистики" onPress={retryWeekly} />
          </>
        )}
        {weekly && (
          <>
            <StatCard
              label="Калории за неделю"
              value={`${weekly.calories} ккал`}
              variant="accent"
            />
            <View style={styles.summary}>
              <View style={styles.summaryItem}>
                <StatCard label="Тренировки" value={`${weekly.workoutCount}`} />
              </View>
              <View style={styles.summaryItem}>
                <StatCard
                  label="Общее время"
                  value={`${Math.floor(weekly.durationSeconds / 60)} мин ${weekly.durationSeconds % 60} сек`}
                />
              </View>
            </View>
            <View style={styles.daily}>
              {weekly.days.map(({ date, calories }, index) => (
                <View key={date} style={styles.day}>
                  <Text style={styles.dayText}>
                    {weekdays[index]} {date.slice(8, 10)}.{date.slice(5, 7)}
                  </Text>
                  <Text style={styles.dayText}>{calories} ккал</Text>
                </View>
              ))}
            </View>
          </>
        )}
        <Text style={styles.historyHeading}>История тренировок</Text>
        {loading && <ActivityIndicator color={colors.primary} />}
        {error && (
          <>
            <Text style={styles.empty}>{error}</Text>
            <Button label="Повторить" onPress={retry} />
          </>
        )}
        {!loading && !error && data?.length === 0 && (
          <Text style={styles.empty}>Пока нет тренировок.</Text>
        )}
        <View style={styles.history}>
          {(data ?? []).map((workout) => (
            <WorkoutHistoryCard
              key={workout.id}
              title={workout.programTitle}
              durationSeconds={workout.durationSeconds}
              calories={workout.calories}
              dateLabel={new Date(workout.createdAt).toLocaleDateString('ru-RU')}
              status={workout.status}
              exercises={workout.exercises}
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
  daily: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    padding: dimensions.cardPadding,
    gap: spacing.sm,
  },
  day: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm },
  dayText: { ...typography.body, color: colors.text },
  historyHeading: { ...typography.subtitle, color: colors.text, marginTop: spacing.sm },
  history: { gap: spacing.sm },
  empty: { ...typography.body, color: colors.textSecondary },
});
