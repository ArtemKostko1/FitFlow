import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { Button, NavigationBar, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Profile" onTabPress={(tab) => navigation.push(tab)} />}
    >
      <View style={styles.content}>
        <Button
          label="Выйти из аккаунта"
          variant="danger"
          onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Registration' }] })}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({ content: { flex: 1, paddingTop: spacing.xl } });
