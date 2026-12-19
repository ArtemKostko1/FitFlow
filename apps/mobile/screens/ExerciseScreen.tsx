import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  AdaptiveContent,
  Button,
  ProgressBar,
  RepetitionCounter,
  ScreenContainer,
  TimerDisplay,
} from '../components';
import { useFetch } from '../hooks/useFetch';
import { programLevelLabels, type Program } from '../types/program';
import type { RootStackParamList } from '../navigation/types';
import { MAX_REPETITIONS, normalizeRepetitions } from '../utils/repetitions';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Exercise'>;

export function ExerciseScreen({ navigation, route }: Props) {
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const backRef = useRef<ComponentRef<typeof View>>(null);

  useLayoutEffect(() => {
    if (Platform.OS === 'web') {
      (backRef.current as unknown as HTMLElement | null)?.focus();
    }
  }, []);

  useEffect(() => {
    return navigation.addListener('beforeRemove', () => {
      if (Platform.OS !== 'web') return;

      const container = containerRef.current as unknown as HTMLElement | null;
      const active = document.activeElement;
      if (active instanceof HTMLElement && container?.contains(active)) active.blur();
    });
  }, [navigation]);

  const {
    data: program,
    loading,
    error,
    retry,
  } = useFetch<Program>(`/api/programs/${route.params.programId}`);
  const [repetitions, setRepetitions] = useState(12);
  const estimatedDurationSeconds = repetitions * 5;

  return (
    <ScreenContainer containerRef={containerRef} includeTopInset>
      <AdaptiveContent contentContainerStyle={styles.content} keyboardAware>
        <Pressable
          ref={backRef}
          accessibilityRole="button"
          accessibilityLabel="Назад"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Image
            source={require('../assets/exercise/arrow-left.png')}
            accessible={false}
            style={styles.arrow}
          />
          <Text style={styles.backText}>Назад</Text>
        </Pressable>
        {!loading && !error && program && (
          <>
            <Text style={styles.title}>{program.title}</Text>
            <Text style={styles.description}>{program.description}</Text>
            <Text style={styles.description}>
              {program.durationMinutes} мин · {programLevelLabels[program.level]}
            </Text>
            <View style={styles.exercise}>
              <ProgressBar current={2} total={6} />
              <TimerDisplay seconds={45} />
              <RepetitionCounter
                repetitions={repetitions}
                estimatedDurationSeconds={estimatedDurationSeconds}
                onCommit={(draft) => setRepetitions(() => normalizeRepetitions(draft))}
                onAdjust={(delta, draft) =>
                  setRepetitions((prev) => {
                    const base = draft === null ? prev : normalizeRepetitions(draft);
                    return Math.max(1, Math.min(MAX_REPETITIONS, base + delta));
                  })
                }
              />
            </View>
            <View style={styles.action}>
              <Button label="Начать тренировку" />
            </View>
          </>
        )}
      </AdaptiveContent>
      {(loading || error) && (
        <View pointerEvents="box-none" style={styles.state}>
          {loading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <View style={styles.errorContent}>
              <Text style={styles.errorText}>{error}</Text>
              <Button label="Повторить" onPress={retry} />
            </View>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: spacing.xl, paddingBottom: spacing.xl },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.sm },
  arrow: {
    width: dimensions.navigationIconSize,
    height: dimensions.navigationIconSize,
    tintColor: colors.text,
  },
  backText: { ...typography.body, color: colors.text },
  title: { ...typography.heading, color: colors.text, marginTop: spacing.xxxl },
  state: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: dimensions.screenPadding,
  },
  errorContent: { alignItems: 'center', gap: spacing.md },
  errorText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  description: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  exercise: { gap: spacing.xl, marginTop: spacing.xl },
  action: { marginTop: 'auto', paddingTop: spacing.xxl },
});
