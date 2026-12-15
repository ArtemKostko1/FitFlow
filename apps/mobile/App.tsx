import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from './theme';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FitFlow</Text>
      <Text style={styles.body}>Your fitness journey starts here.</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: { ...typography.heading, color: colors.primary, marginBottom: spacing.sm },
  body: { ...typography.body, color: colors.text },
});
