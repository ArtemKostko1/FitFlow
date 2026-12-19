import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from './context/UserContext';
import { RootNavigator } from './navigation/RootNavigator';

export default function App() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([1]);
  const toggleFavorite = (id: number) => {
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
