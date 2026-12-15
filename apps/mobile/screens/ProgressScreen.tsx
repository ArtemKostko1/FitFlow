import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { NavigationBar, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Progress'>;

export function ProgressScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Progress" onTabPress={(tab) => navigation.push(tab)} />}
    >
      <View style={styles.content} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ content: { flex: 1 } });
