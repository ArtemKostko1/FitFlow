import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { colors, dimensions, spacing, typography } from '../theme';

export type NavigationTab = 'Programs' | 'Progress' | 'Profile';
export type NavigationBarProps = {
  activeTab: NavigationTab;
  onTabPress: (tab: NavigationTab) => void;
};

const tabs: { tab: NavigationTab; label: string; icon: ImageSourcePropType }[] = [
  { tab: 'Programs', label: 'Программы', icon: require('../assets/navigation/dumbbell.png') },
  { tab: 'Progress', label: 'Прогресс', icon: require('../assets/navigation/chart.png') },
  { tab: 'Profile', label: 'Профиль', icon: require('../assets/navigation/user.png') },
];

export function NavigationBar({ activeTab, onTabPress }: NavigationBarProps) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {tabs.map(({ tab, label, icon }) => {
        const selected = tab === activeTab;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) onTabPress(tab);
            }}
            style={styles.tab}
          >
            <Image
              source={icon}
              accessible={false}
              style={[styles.icon, selected && styles.selectedIcon]}
            />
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
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    gap: spacing.xs,
  },
  icon: {
    width: dimensions.navigationIconSize,
    height: dimensions.navigationIconSize,
    tintColor: colors.textSecondary,
  },
  selectedIcon: { tintColor: colors.primary },
  label: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  selected: { color: colors.primary, fontWeight: '600' },
});
