import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, NavigationBar, ProgramCard, ScreenContainer } from '../components';
import { apiRequest } from '../api/client';
import { useWorkoutSettings } from '../context/WorkoutSettingsContext';
import { programSeconds, secondsLabel } from '../utils/workout';
import { useFetch } from '../hooks/useFetch';
import { programLevelLabels, type Program, type ProgramLevel } from '../types/program';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'> & {
  userKey: string;
};

export function ProgramsScreen({ navigation, userKey }: Props) {
  const containerRef = useRef<ComponentRef<typeof View>>(null);
  const returnFocusRef = useRef<ComponentRef<typeof View> | null>(null);
  const fallbackFocusRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    return navigation.addListener('focus', () => {
      if (Platform.OS !== 'web' || !returnFocusRef.current) return;

      const button = returnFocusRef.current as unknown as HTMLElement;
      const fallback = fallbackFocusRef.current as unknown as HTMLElement | null;
      returnFocusRef.current = null;
      (button.isConnected ? button : fallback)?.focus();
    });
  }, [navigation]);

  const { settings } = useWorkoutSettings();
  const [mode, setMode] = useState<'all' | 'favorites'>('all');
  const [level, setLevel] = useState<ProgramLevel | 'all'>('all');
  const path = level === 'all' ? '/api/programs' : `/api/programs?level=${level}`;
  const catalog = useFetch<Program[]>(path);
  const favorites = useFetch<{ programIds: number[] }>(
    `/api/favorites?userKey=${encodeURIComponent(userKey)}`,
  );
  const mutation = useRef<AbortController | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => () => mutation.current?.abort(), []);

  function reloadFavorites() {
    setSaveError(null);
    favorites.retry();
  }

  async function toggleFavorite(id: number) {
    if (!favorites.data || mutation.current || saveError) return;
    const controller = new AbortController();
    mutation.current = controller;
    setSaving(true);
    try {
      const method = favorites.data.programIds.includes(id) ? 'DELETE' : 'PUT';
      await apiRequest<void>(`/api/favorites/${id}`, controller.signal, { userKey }, method);
      if (!controller.signal.aborted) reloadFavorites();
    } catch (error) {
      if (!controller.signal.aborted) {
        setSaveError(error instanceof Error ? error.message : 'Не удалось сохранить избранное.');
      }
    } finally {
      mutation.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  const favoriteIds = favorites.data?.programIds ?? [];
  const loading = catalog.loading || (mode === 'favorites' && favorites.loading);
  const visiblePrograms =
    mode === 'all'
      ? (catalog.data ?? [])
      : (catalog.data ?? []).filter((program) => favoriteIds.includes(program.id));
  const isEmpty = !loading && !catalog.error && !favorites.error && visiblePrograms.length === 0;
  return (
    <ScreenContainer
      containerRef={containerRef}
      footer={<NavigationBar activeTab="Programs" onTabPress={(tab) => navigation.replace(tab)} />}
      padded={false}
    >
      <View style={styles.listHeader}>
        <View style={styles.segments}>
          {(['all', 'favorites'] as const).map((item) => (
            <Pressable
              key={item}
              ref={item === 'all' ? fallbackFocusRef : undefined}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === item }}
              onPress={() => setMode((prev) => (prev === item ? prev : item))}
              style={[styles.segment, mode === item && styles.selectedSegment]}
            >
              <Text style={mode === item ? styles.selectedSegmentText : styles.segmentText}>
                {item === 'all' ? 'Все' : 'Избранное'}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.filters}>
          {(['all', 'beginner', 'intermediate'] as const).map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: level === item }}
              onPress={() => setLevel(item)}
              style={[styles.filter, level === item && styles.selectedFilter]}
            >
              <Text style={level === item ? styles.selectedFilterText : styles.filterText}>
                {item === 'all' ? 'Все уровни' : programLevelLabels[item]}
              </Text>
            </Pressable>
          ))}
        </View>
        {(favorites.error || saveError) && (
          <View style={styles.favoriteFeedback}>
            <Text accessibilityLiveRegion="polite" style={styles.empty}>
              {favorites.error || saveError}
            </Text>
            <Button label="Обновить избранное" onPress={reloadFavorites} />
          </View>
        )}
        {saving && (
          <ActivityIndicator accessibilityLabel="Сохранение избранного" color={colors.primary} />
        )}
      </View>
      <FlatList
        scrollIndicatorInsets={{ right: 0 }}
        alwaysBounceVertical
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              catalog.retry();
              if (!mutation.current) reloadFavorites();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        data={visiblePrograms}
        extraData={settings}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {loading ? null : catalog.error ? (
              <>
                <Text style={styles.empty}>{catalog.error}</Text>
                <Button label="Повторить" onPress={catalog.retry} />
              </>
            ) : mode === 'favorites' ? (
              favorites.data && (
                <>
                  <Image
                    source={require('../assets/programs/heart-remove.png')}
                    accessible={false}
                    style={styles.emptyIcon}
                  />
                  <Text style={styles.empty}>Нет избранных программ для выбранного уровня</Text>
                </>
              )
            ) : (
              <Text style={styles.empty}>Программы не найдены</Text>
            )}
          </View>
        }
        keyExtractor={(program) => String(program.id)}
        contentContainerStyle={[
          styles.content,
          (isEmpty || loading || !!catalog.error) && styles.emptyContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item: program }) => (
          <View style={styles.cardContainer}>
            <ProgramCard
              title={program.title}
              durationLabel={secondsLabel(programSeconds(program, settings[program.id]))}
              level={programLevelLabels[program.level]}
              isFavorite={favoriteIds.includes(program.id)}
              favoriteDisabled={!favorites.data || saving || !!saveError}
              onToggleFavorite={() => void toggleFavorite(program.id)}
              onStart={(button) => {
                if (Platform.OS === 'web') {
                  returnFocusRef.current = button;
                  const container = containerRef.current as unknown as HTMLElement | null;
                  const active = document.activeElement;
                  if (active instanceof HTMLElement && container?.contains(active)) active.blur();
                }
                navigation.navigate('Exercise', { programId: program.id });
              }}
            />
          </View>
        )}
      />
      {loading && (
        <View pointerEvents="none" style={styles.loadingOverlay}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingBottom: spacing.lg },
  cardContainer: { paddingHorizontal: dimensions.screenPadding },
  favoriteFeedback: { gap: spacing.sm },
  listHeader: {
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: dimensions.screenPadding,
  },
  segments: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: dimensions.borderRadius,
    padding: spacing.xs,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions.inputHeight - spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: dimensions.borderRadius,
  },
  selectedSegment: { backgroundColor: colors.primary },
  segmentText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  selectedSegmentText: {
    ...typography.body,
    color: colors.surface,
    fontWeight: '600',
    textAlign: 'center',
  },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filter: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: dimensions.navigationHeight,
    minHeight: dimensions.inputHeight - spacing.sm,
    padding: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: dimensions.borderRadius,
  },
  selectedFilter: { borderColor: colors.primary },
  filterText: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  selectedFilterText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  separator: { height: spacing.sm },
  emptyContent: { flexGrow: 1 },
  emptyContainer: {
    flexGrow: 1,
    minHeight: dimensions.navigationHeight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: dimensions.screenPadding,
    paddingVertical: spacing.lg,
  },
  emptyIcon: {
    width: dimensions.buttonHeight,
    height: dimensions.buttonHeight,
    tintColor: colors.textSecondary,
  },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
