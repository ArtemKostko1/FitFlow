import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Button,
  ProgressBar,
  RepetitionCounter,
  ScreenContainer,
  TimerDisplay,
} from '../components';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Exercise'>;

export function ExerciseScreen({ navigation }: Props) {
  return (
    <ScreenContainer includeTopInset>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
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
        <Text style={styles.title}>Приседания</Text>
        <View style={styles.exercise}>
          <ProgressBar current={2} total={6} />
          <TimerDisplay seconds={45} />
          <RepetitionCounter repetitions={12} estimatedDurationMinutes={5} />
        </View>
        <View style={styles.action}>
          <Button label="Начать тренировку" />
        </View>
      </ScrollView>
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
  exercise: { gap: spacing.xl, marginTop: spacing.xl },
  action: { marginTop: 'auto', paddingTop: spacing.xxl },
});
