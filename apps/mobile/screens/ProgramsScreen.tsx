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
import { useWorkoutSettings } from '../context/WorkoutSettingsContext';
import { programSeconds, secondsLabel } from '../utils/workout';
import { useFetch } from '../hooks/useFetch';
import { programLevelLabels, type Program, type ProgramLevel } from '../types/program';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'> & {
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
};

export function ProgramsScreen({ navigation, favoriteIds, onToggleFavorite }: Props) {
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
  const { data, loading, error, retry } = useFetch<Program[]>(path);
  const visiblePrograms =
    mode === 'all'
      ? (data ?? [])
      : (data ?? []).filter((program) => favoriteIds.includes(program.id));
  const isEmpty = !loading && !error && visiblePrograms.length === 0;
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
      </View>
      <FlatList
        scrollIndicatorInsets={{ right: 0 }}
        alwaysBounceVertical
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={retry}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        data={visiblePrograms}
        extraData={settings}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {loading ? null : error ? (
              <>
                <Text style={styles.empty}>{error}</Text>
                <Button label="Повторить" onPress={retry} />
              </>
            ) : mode === 'favorites' ? (
              <>
                <Image
                  source={require('../assets/programs/heart-remove.png')}
                  accessible={false}
                  style={styles.emptyIcon}
                />
                <Text style={styles.empty}>Нет избранных программ для выбранного уровня</Text>
              </>
            ) : (
              <Text style={styles.empty}>Программы не найдены</Text>
            )}
          </View>
        }
        keyExtractor={(program) => String(program.id)}
        contentContainerStyle={[
          styles.content,
          (isEmpty || loading || !!error) && styles.emptyContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item: program }) => (
          <View style={styles.cardContainer}>
            <ProgramCard
              title={program.title}
              durationLabel={secondsLabel(programSeconds(program, settings[program.id]))}
              level={programLevelLabels[program.level]}
              isFavorite={favoriteIds.includes(program.id)}
              onToggleFavorite={() => onToggleFavorite(program.id)}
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
