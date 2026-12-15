import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { Button, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

export function RegistrationScreen({ navigation }: Props) {
  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Button label="Зарегистрироваться" onPress={() => navigation.navigate('Programs')} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ content: { flex: 1, paddingTop: spacing.xl } });
