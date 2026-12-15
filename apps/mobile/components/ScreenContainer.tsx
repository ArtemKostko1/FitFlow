import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, dimensions } from '../theme';

export type ScreenContainerProps = {
  children: ReactNode;
  footer?: ReactNode;
  includeTopInset?: boolean;
};

export function ScreenContainer({
  children,
  footer,
  includeTopInset = false,
}: ScreenContainerProps) {
  const hasFooter = footer != null;

  return (
    <View style={styles.container}>
      <SafeAreaView
        edges={{
          top: includeTopInset ? 'additive' : 'off',
          left: 'additive',
          right: 'additive',
          bottom: hasFooter ? 'off' : 'additive',
        }}
        style={styles.content}
      >
        {children}
      </SafeAreaView>
      {hasFooter && (
        <View style={styles.footer}>
          <SafeAreaView edges={['left', 'right', 'bottom']}>{footer}</SafeAreaView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: dimensions.screenPadding },
  footer: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
