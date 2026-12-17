import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from './context/UserContext';
import { programs } from './data/programs';
import { RootNavigator } from './navigation/RootNavigator';

export default function App() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    programs.filter((program) => program.isFavorite).map((program) => program.id),
  );
  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <SafeAreaProvider>
      <UserProvider>
        <NavigationContainer>
          <RootNavigator favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
          <StatusBar style="auto" />
        </NavigationContainer>
      </UserProvider>
    </SafeAreaProvider>
  );
}
