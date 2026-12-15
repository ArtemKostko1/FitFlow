import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, dimensions } from '../theme';

export type ScreenContainerProps = { children: ReactNode };

export function ScreenContainer({ children }: ScreenContainerProps) {
  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: dimensions.screenPadding,
  },
});
