import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState } from 'react';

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

export function RootNavigator() {
  const { user } = useUser();
  const [favoritesByEmail, setFavoritesByEmail] = useState<Record<string, number[]>>({});
  const favoriteIds = (user && favoritesByEmail[user.email]) || [];

  function toggleFavorite(id: number) {
    if (!user) return;
    const { email } = user;
    setFavoritesByEmail((current) => {
      const ids = current[email] ?? [];
      return {
        ...current,
        [email]: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
      };
    });
  }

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
            options={{ headerShown: false, title: 'Регистрация', animation: 'fade' }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false, title: 'Вход', animation: 'fade' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Programs" options={{ title: 'Программы', animation: 'fade' }}>
            {(props) => (
              <ProgramsScreen
                {...props}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
              />
            )}
          </Stack.Screen>
          <Stack.Screen
            name="Exercise"
            component={ExerciseScreen}
            options={{ headerShown: false, animation: 'fade' }}
          />
          <Stack.Screen
            name="Progress"
            component={ProgressScreen}
            options={{ title: 'Прогресс', animation: 'fade' }}
          />
          <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'Профиль', animation: 'fade' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
