import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { NavigationBar, ProgramCard, ScreenContainer } from '../components';
import { programLevelLabels, programs } from '../data/programs';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'>;

export function ProgramsScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Programs" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <FlatList
        data={programs}
        keyExtractor={(program) => program.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.segments}>
              <View style={[styles.segment, styles.selectedSegment]}>
                <Text style={styles.selectedSegmentText}>Все</Text>
              </View>
              <View style={styles.segment}>
                <Text style={styles.segmentText}>Избранное</Text>
              </View>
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
            isFavorite={program.isFavorite}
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
});
