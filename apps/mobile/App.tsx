import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UserProvider } from './context/UserContext';
import { RootNavigator } from './navigation/RootNavigator';
import { dimensions } from './theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <UserProvider>
        <View style={styles.app}>
          <NavigationContainer>
            <RootNavigator />
            <StatusBar style="auto" />
          </NavigationContainer>
        </View>
      </UserProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, width: '100%', maxWidth: dimensions.maxScreenWidth, alignSelf: 'center' },
});
