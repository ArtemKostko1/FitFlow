import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/types';
import { AuthForm } from './AuthForm';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

export function RegistrationScreen({ navigation }: Props) {
  return (
    <AuthForm
      mode="registration"
      onSuccess={() => navigation.reset({ index: 0, routes: [{ name: 'Programs' }] })}
      onSwitch={() => navigation.replace('Login')}
    />
  );
}
