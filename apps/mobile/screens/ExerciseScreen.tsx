import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { apiRequest } from '../api/client';
import {
  AdaptiveContent,
  Button,
  ProgressBar,
  RepetitionCounter,
  ScreenContainer,
  TimerDisplay,
} from '../components';
import { useWorkoutSettings } from '../context/WorkoutSettingsContext';
import { useFetch } from '../hooks/useFetch';
import { programLevelLabels, type Program } from '../types/program';
import type { ExerciseResult, WorkoutSubmission } from '../types/workout';
import type { RootStackParamList } from '../navigation/types';
import { MAX_REPETITIONS, normalizeRepetitions } from '../utils/repetitions';
import {
  createAttemptId,
  monotonicNow,
  programSeconds,
  REST_SECONDS,
  secondsLabel,
  type Repetitions,
} from '../utils/workout';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Exercise'> & { userKey: string };
type SettingsResponse = { exercises: { exerciseId: number; repetitions: number }[] };
type Stage = {
  phase: 'exercise' | 'rest';
  index: number;
  boundary: number;
  boundaryMs: number;
  results: ExerciseResult[];
};
const MAX_MS = 86400 * 1000;

export function ExerciseScreen({ navigation, route, userKey }: Props) {
  const { remember } = useWorkoutSettings();
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const backRef = useRef<ComponentRef<typeof View>>(null);
  const programPath = '/api/programs/' + route.params.programId;
  const settingsPath = programPath + '/settings';
  const details = useFetch<Program>(programPath);
  const settings = useFetch<SettingsResponse>(
    settingsPath + '?userKey=' + encodeURIComponent(userKey),
  );
  const program = details.data;
  const loading = details.loading || settings.loading;
  const error = details.error ?? settings.error;
  const baseline: Repetitions = Object.fromEntries(
    settings.data?.exercises.map(({ exerciseId, repetitions }) => [exerciseId, repetitions]) ?? [],
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const settingsMutation = useRef<AbortController | null>(null);
  useEffect(() => () => settingsMutation.current?.abort(), []);
  const [values, setValues] = useState<Repetitions>({});
  const valuesRef = useRef<Repetitions>({});
  const inputDrafts = useRef<Record<number, string | null>>({});
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const stageRef = useRef<Stage | null>(null);
  const [dialog, setDialog] = useState(false);
  const [pending, setPending] = useState<WorkoutSubmission | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const finishing = useRef(false);
  const inFlight = useRef(false);
  const foreground = useRef(AppState.currentState === 'active');

  const updateValue = (id: number, value: number) => {
    valuesRef.current = { ...valuesRef.current, [id]: value };
    setValues(valuesRef.current);
  };
  const measure = useCallback(
    () =>
      Math.min(
        MAX_MS,
        elapsedRef.current +
          (startRef.current === null ? 0 : Math.max(0, monotonicNow() - startRef.current)),
      ),
    [],
  );
  const pause = useCallback(() => {
    elapsedRef.current = measure();
    startRef.current = null;
    setElapsed(elapsedRef.current);
    setRunning(false);
  }, [measure]);
  const submit = useCallback(async (result: WorkoutSubmission) => {
    if (inFlight.current || !foreground.current) return;
    inFlight.current = true;
    setSending(true);
    setSendError(null);
    try {
      await apiRequest('/api/workouts', undefined, result);
      setPending(null);
      setCompleted(true);
    } catch (e) {
      setSendError(e instanceof Error ? e.message : 'Не удалось сохранить тренировку.');
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }, []);
  useLayoutEffect(() => {
    if (Platform.OS === 'web') (backRef.current as unknown as HTMLElement | null)?.focus();
  }, []);
  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (Platform.OS !== 'web' || (started && !completed)) return;
        const container = containerRef.current as unknown as HTMLElement | null;
        const active = document.activeElement;
        if (active instanceof HTMLElement && container?.contains(active)) active.blur();
      }),
    [navigation, started, completed],
  );
  usePreventRemove(started && !completed, () => setDialog(true));
  useEffect(() => {
    if (completed) navigation.replace('Progress');
  }, [completed, navigation]);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const value = measure();
      setElapsed(value);
      if (value >= MAX_MS) pause();
    }, 250);
    return () => clearInterval(timer);
  }, [running, measure, pause]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      foreground.current = state === 'active';
      if (state !== 'active') pause();
      else if (pending) void submit(pending);
    });
    return () => subscription.remove();
  }, [pause, pending, submit]);
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(() => {
      if (foreground.current) void submit(pending);
    }, 10000);
    return () => clearInterval(timer);
  }, [pending, submit]);

  const start = async () => {
    if (
      !program ||
      !settings.data ||
      !foreground.current ||
      startedRef.current ||
      settingsMutation.current
    )
      return;

    const selected = { ...baseline, ...valuesRef.current };
    const changes = program.exercises.flatMap((item) => {
      const draft = inputDrafts.current[item.id];
      const saved = baseline[item.id] ?? item.repetitions;
      const repetitions =
        draft == null ? (selected[item.id] ?? saved) : normalizeRepetitions(draft);
      selected[item.id] = repetitions;
      return repetitions === saved ? [] : [{ exerciseId: item.id, repetitions }];
    });
    setSettingsError(null);
    if (changes.length > 0) {
      const controller = new AbortController();
      settingsMutation.current = controller;
      setSavingSettings(true);
      try {
        await apiRequest<void>(
          settingsPath,
          controller.signal,
          { userKey, exercises: changes },
          'PATCH',
        );
        if (controller.signal.aborted) return;
      } catch (error) {
        if (!controller.signal.aborted) {
          setSettingsError(
            error instanceof Error ? error.message : 'Не удалось сохранить повторения.',
          );
        }
        return;
      } finally {
        settingsMutation.current = null;
        if (!controller.signal.aborted) setSavingSettings(false);
      }
    }

    valuesRef.current = selected;
    setValues(selected);
    remember(program.id, selected);
    const initial: Stage = { phase: 'exercise', index: 0, boundary: 0, boundaryMs: 0, results: [] };
    stageRef.current = initial;
    setStage(initial);
    startedRef.current = true;
    setStarted(true);
    if (foreground.current) {
      startRef.current = monotonicNow();
      setRunning(true);
    }
  };
  const resume = () => {
    if (!foreground.current || startRef.current !== null || elapsedRef.current >= MAX_MS) return;
    startRef.current = monotonicNow();
    setRunning(true);
  };
  const finish = (full: boolean) => {
    setDialog(false);
    if (pending) {
      void submit(pending);
      return;
    }
    const current = stageRef.current;
    if (!program || !current || finishing.current) return;
    finishing.current = true;
    const total = Math.max(1, Math.ceil(measure() / 1000));
    pause();
    const results = current.results.map((result) => ({ ...result }));
    const interval = total - current.boundary;
    if (current.phase === 'exercise') {
      const exercise = program.exercises[current.index];
      results.push({
        exerciseId: exercise.id,
        repetitions: valuesRef.current[exercise.id],
        status: full ? 'completed' : 'incomplete',
        durationSeconds: interval,
        restSeconds: null,
      });
    } else {
      results[current.index].restSeconds = interval;
    }
    for (let i = results.length; i < program.exercises.length; i++) {
      const exercise = program.exercises[i];
      results.push({
        exerciseId: exercise.id,
        repetitions: valuesRef.current[exercise.id],
        status: 'not_started',
        durationSeconds: 0,
        restSeconds: null,
      });
    }
    const result: WorkoutSubmission = {
      programId: program.id,
      userKey,
      attemptId: createAttemptId(),
      status: full ? 'completed' : 'interrupted',
      exercises: results,
    };
    setPending(result);
    void submit(result);
  };
  const advance = () => {
    const current = stageRef.current;
    if (!program || !current || !running || finishing.current) return;
    if (current.phase === 'exercise' && current.index === program.exercises.length - 1) {
      finish(true);
      return;
    }
    const boundaryMs = measure();
    const boundary = Math.floor(boundaryMs / 1000);
    const durationSeconds = boundary - current.boundary;
    const results = current.results.map((result) => ({ ...result }));
    let next: Stage;
    if (current.phase === 'exercise') {
      const exercise = program.exercises[current.index];
      results.push({
        exerciseId: exercise.id,
        repetitions: valuesRef.current[exercise.id],
        status: 'completed',
        durationSeconds,
        restSeconds: null,
      });
      next = { phase: 'rest', index: current.index, boundary, boundaryMs, results };
    } else {
      results[current.index].restSeconds = durationSeconds;
      next = { phase: 'exercise', index: current.index + 1, boundary, boundaryMs, results };
    }
    stageRef.current = next;
    setStage(next);
    setElapsed(measure());
  };
  const active = stage && program ? program.exercises[stage.index] : null;
  const target =
    stage?.phase === 'rest'
      ? REST_SECONDS
      : active
        ? (values[active.id] ?? active.repetitions) * 5
        : 0;
  const remaining = target - (elapsed - (stage?.boundaryMs ?? 0)) / 1000;
  const overtime = remaining <= 0;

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
            {!started ? (
              <>
                <Text style={styles.description}>
                  Примерное время:{' '}
                  {secondsLabel(programSeconds(program, { ...baseline, ...values }))} ·{' '}
                  {programLevelLabels[program.level]}
                </Text>
                <View style={styles.exercise}>
                  {program.exercises.map((exercise, index) => (
                    <View key={exercise.id} style={styles.exerciseCard}>
                      <Text style={styles.description}>
                        {index + 1}. {exercise.title}
                      </Text>
                      <RepetitionCounter
                        disabled={savingSettings}
                        repetitions={
                          values[exercise.id] ?? baseline[exercise.id] ?? exercise.repetitions
                        }
                        estimatedDurationSeconds={
                          (values[exercise.id] ?? baseline[exercise.id] ?? exercise.repetitions) * 5
                        }
                        onDraftChange={(draft) => {
                          inputDrafts.current[exercise.id] = draft;
                        }}
                        onCommit={(draft) => updateValue(exercise.id, normalizeRepetitions(draft))}
                        onAdjust={(delta, draft) => {
                          const base =
                            draft === null
                              ? (valuesRef.current[exercise.id] ??
                                baseline[exercise.id] ??
                                exercise.repetitions)
                              : normalizeRepetitions(draft);
                          updateValue(
                            exercise.id,
                            Math.max(1, Math.min(MAX_REPETITIONS, base + delta)),
                          );
                        }}
                      />
                    </View>
                  ))}
                </View>
                <View style={styles.action}>
                  {settingsError && <Text style={styles.errorText}>{settingsError}</Text>}
                  <Button
                    label={savingSettings ? 'Сохранение повторений…' : 'Начать тренировку'}
                    disabled={savingSettings}
                    onPress={() => void start()}
                  />
                </View>
              </>
            ) : (
              stage &&
              active && (
                <>
                  <Text style={styles.description}>
                    Общее время: {secondsLabel(Math.floor(elapsed / 1000))}
                  </Text>
                  <View style={styles.exercise}>
                    <ProgressBar current={stage.index + 1} total={program.exercises.length} />
                    <Text style={styles.description}>
                      {stage.phase === 'exercise'
                        ? `${active.title} · ${values[active.id]} повторений`
                        : `Отдых. Следующее: ${program.exercises[stage.index + 1].title}`}
                    </Text>
                    <TimerDisplay
                      seconds={overtime ? Math.floor(-remaining) : Math.ceil(remaining)}
                      overtime={overtime}
                      label={stage.phase === 'rest' ? 'Отдых' : 'Упражнение'}
                    />
                    {elapsed >= MAX_MS && (
                      <Text style={styles.errorText}>
                        Достигнут предел 24 часа. Завершите тренировку через кнопку «Назад».
                      </Text>
                    )}
                  </View>
                  <View style={styles.action}>
                    {pending ? (
                      <>
                        <Text style={styles.errorText}>
                          {sending
                            ? 'Сохраняем тренировку…'
                            : `${sendError ?? 'Не удалось сохранить тренировку.'} Результат сохранён в памяти приложения; повторим автоматически.`}
                        </Text>
                        <Button
                          label="Повторить"
                          disabled={sending}
                          onPress={() => void submit(pending)}
                        />
                      </>
                    ) : (
                      <>
                        <Button
                          label={running ? 'Пауза' : 'Продолжить'}
                          disabled={elapsed >= MAX_MS}
                          onPress={running ? pause : resume}
                        />
                        <Button
                          label={
                            stage.phase === 'rest'
                              ? 'Начать следующее упражнение'
                              : 'Завершить упражнение'
                          }
                          disabled={!running}
                          variant="secondary"
                          onPress={advance}
                        />
                      </>
                    )}
                  </View>
                </>
              )
            )}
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
              <Button
                label="Повторить"
                onPress={() => {
                  if (details.error) details.retry();
                  if (settings.error) settings.retry();
                }}
              />
            </View>
          )}
        </View>
      )}
      <Modal
        visible={dialog}
        transparent
        animationType="fade"
        onRequestClose={() => setDialog(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={styles.title}>Завершить тренировку?</Text>
            <Text style={styles.description}>Результат будет отправлен на сервер.</Text>
            <Button label="Остаться" variant="secondary" onPress={() => setDialog(false)} />
            <Button label="Завершить" disabled={sending} onPress={() => finish(false)} />
          </View>
        </View>
      </Modal>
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
  exerciseCard: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: dimensions.borderRadius,
    gap: spacing.sm,
  },
  action: { marginTop: 'auto', paddingTop: spacing.xxl, gap: spacing.sm },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: dimensions.borderRadius,
    padding: spacing.xl,
    gap: spacing.md,
  },
});
