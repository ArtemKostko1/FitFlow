import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/types';
import { AuthForm } from './AuthForm';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  return (
    <AuthForm
      mode="login"
      onSuccess={() => navigation.reset({ index: 0, routes: [{ name: 'Programs' }] })}
      onSwitch={() => navigation.replace('Registration')}
    />
  );
}
