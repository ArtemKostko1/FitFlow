import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { Button, NavigationBar, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'>;

export function ProgramsScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Programs" onTabPress={(tab) => navigation.push(tab)} />}
    >
      <View style={styles.content}>
        <Button label="Начать тренировку" onPress={() => navigation.navigate('Exercise')} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ content: { flex: 1, paddingTop: spacing.xl } });
