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

import type { Workout } from '../types/workout';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

export function ProgressScreen({ navigation }: Props) {
  const { user } = useUser();
  const { data, loading, error, retry } = useFetch<Workout[]>(
    `/api/workouts?userKey=${encodeURIComponent(user?.email ?? '')}`,
  );
  useFocusEffect(
    useCallback(() => {
      retry();
    }, [retry]),
  );
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const week = (data ?? []).filter(
    (item) => new Date(item.createdAt).getTime() >= weekStart.getTime(),
  );
  const totalSeconds = week.reduce((sum, item) => sum + item.durationSeconds, 0);
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Progress" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <AdaptiveContent contentContainerStyle={styles.content}>
        {!loading && !error && (
          <>
            <Text style={styles.heading}>За эту неделю</Text>
            <StatCard
              label="Калории за неделю"
              value={`${week.reduce((sum, item) => sum + item.calories, 0)} ккал`}
              variant="accent"
            />
            <View style={styles.summary}>
              <View style={styles.summaryItem}>
                <StatCard label="Тренировки" value={`${week.length}`} />
              </View>
              <View style={styles.summaryItem}>
                <StatCard
                  label="Общее время"
                  value={`${Math.floor(totalSeconds / 60)} мин ${totalSeconds % 60} сек`}
                />
              </View>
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
  historyHeading: { ...typography.subtitle, color: colors.text, marginTop: spacing.sm },
  history: { gap: spacing.sm },
  empty: { ...typography.body, color: colors.textSecondary },
});
