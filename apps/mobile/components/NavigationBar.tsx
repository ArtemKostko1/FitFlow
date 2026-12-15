import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type NavigationTab = 'Programs' | 'Progress' | 'Profile';
export type NavigationBarProps = {
  activeTab: NavigationTab;
  onTabPress: (tab: NavigationTab) => void;
};

const tabs: { tab: NavigationTab; label: string }[] = [
  { tab: 'Programs', label: 'Программы' },
  { tab: 'Progress', label: 'Прогресс' },
  { tab: 'Profile', label: 'Профиль' },
];

export function NavigationBar({ activeTab, onTabPress }: NavigationBarProps) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {tabs.map(({ tab, label }) => {
        const selected = tab === activeTab;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) onTabPress(tab);
            }}
            style={styles.tab}
          >
            <Text style={[styles.label, selected && styles.selected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: dimensions.navigationHeight,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xs },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  selected: { color: colors.primary, fontWeight: '600' },
});
