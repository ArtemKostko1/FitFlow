import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../navigation/types';
import { AuthForm } from './AuthForm';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

export function RegistrationScreen({ navigation }: Props) {
  return <AuthForm mode="registration" onSwitch={() => navigation.replace('Login')} />;
}
