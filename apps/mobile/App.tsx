import { NavigationContainer } from '@react-navigation/native';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WorkoutSettingsProvider } from './context/WorkoutSettingsContext';
import { UserProvider } from './context/UserContext';
import { RootNavigator } from './navigation/RootNavigator';
import { dimensions } from './theme';

export default function App() {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([1]);
  const toggleFavorite = (id: number) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <SafeAreaProvider>
      <WorkoutSettingsProvider>
        <UserProvider>
          <View style={styles.app}>
            <NavigationContainer>
              <RootNavigator favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
              <StatusBar style="auto" />
            </NavigationContainer>
          </View>
        </UserProvider>
      </WorkoutSettingsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, width: '100%', maxWidth: dimensions.maxScreenWidth, alignSelf: 'center' },
});
