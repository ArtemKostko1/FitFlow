import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useUser } from '../context/UserContext';
import { ExerciseScreen } from '../screens/ExerciseScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProgramsScreen } from '../screens/ProgramsScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { RegistrationScreen } from '../screens/RegistrationScreen';
import { colors } from '../theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator({
  favoriteIds,
  onToggleFavorite,
}: {
  favoriteIds: number[];
  onToggleFavorite: (id: number) => void;
}) {
  const { user } = useUser();

  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerBackButtonDisplayMode: 'minimal',
        headerBackVisible: false,
      }}
    >
      {!user ? (
        <>
          <Stack.Screen
            name="Registration"
            component={RegistrationScreen}
            options={{ headerShown: false, title: 'Регистрация' }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false, title: 'Вход' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Programs" options={{ title: 'Программы', animation: 'none' }}>
            {(props) => (
              <ProgramsScreen
                {...props}
                favoriteIds={favoriteIds}
                onToggleFavorite={onToggleFavorite}
              />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="Exercise"
            component={ExerciseScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Progress"
            component={ProgressScreen}
            options={{ title: 'Прогресс', animation: 'none' }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Профиль', animation: 'none' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
