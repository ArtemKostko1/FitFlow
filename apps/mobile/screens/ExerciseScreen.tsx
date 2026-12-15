import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Exercise'>;

export function ExerciseScreen(_props: Props) {
  return <ScreenContainer>{null}</ScreenContainer>;
}
