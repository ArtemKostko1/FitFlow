import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { WorkoutSettingsProvider } from '../context/WorkoutSettingsContext';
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

  return (
    <WorkoutSettingsProvider key={user?.email}>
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
              {(props) => <ProgramsScreen {...props} key={user.email} userKey={user.email} />}
            </Stack.Screen>
            <Stack.Screen name="Exercise" options={{ headerShown: false, animation: 'fade' }}>
              {(props) => (
                <ExerciseScreen
                  {...props}
                  key={props.route.params.programId}
                  userKey={user.email}
                />
              )}
            </Stack.Screen>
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
    </WorkoutSettingsProvider>
  );
}
