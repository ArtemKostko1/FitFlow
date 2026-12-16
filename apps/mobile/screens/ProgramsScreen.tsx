import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { NavigationBar, ProgramCard, ScreenContainer } from '../components';
import { programLevelLabels, programs } from '../data/programs';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'> & {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
};

export function ProgramsScreen({ navigation, favoriteIds, onToggleFavorite }: Props) {
  const [mode, setMode] = useState<'all' | 'favorites'>('all');
  const visiblePrograms =
    mode === 'all' ? programs : programs.filter((program) => favoriteIds.includes(program.id));
  const isEmptyFavorites = mode === 'favorites' && visiblePrograms.length === 0;
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Programs" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <FlatList
        data={visiblePrograms}
        extraData={favoriteIds}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {mode === 'favorites' && (
              <>
                <Image
                  source={require('../assets/programs/heart-remove.png')}
                  accessible={false}
                  style={styles.emptyIcon}
                />
                <Text style={styles.empty}>В избранном пока нет программ</Text>
              </>
            )}
          </View>
        }
        keyExtractor={(program) => program.id}
        contentContainerStyle={[styles.content, isEmptyFavorites && styles.emptyContent]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.segments}>
              {(['all', 'favorites'] as const).map((item) => (
                <Pressable
                  key={item}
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
              <View style={[styles.filter, styles.selectedFilter]}>
                <Text style={styles.selectedFilterText}>Все уровни</Text>
              </View>
              <View style={styles.filter}>
                <Text style={styles.filterText}>{programLevelLabels.beginner}</Text>
              </View>
              <View style={styles.filter}>
                <Text style={styles.filterText}>{programLevelLabels.intermediate}</Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item: program }) => (
          <ProgramCard
            title={program.title}
            durationMinutes={program.durationMinutes}
            level={programLevelLabels[program.level]}
            isFavorite={favoriteIds.includes(program.id)}
            onToggleFavorite={() => onToggleFavorite(program.id)}
            onStart={() => navigation.navigate('Exercise')}
          />
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.lg },
  listHeader: { gap: spacing.lg, marginBottom: spacing.lg },
  segments: {
    flexDirection: 'row',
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
    paddingVertical: spacing.lg,
  },
  emptyIcon: {
    width: dimensions.buttonHeight,
    height: dimensions.buttonHeight,
    tintColor: colors.textSecondary,
  },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
