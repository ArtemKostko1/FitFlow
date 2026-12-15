import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, InputPreview, NavigationBar, ProgramCard, ScreenContainer } from './components';
import { colors, spacing, typography } from './theme';

const noop = () => {};

export default function App() {
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Компоненты FitFlow</Text>
        <Button label="Основная кнопка" onPress={noop} />
        <Button label="Дополнительная кнопка" variant="secondary" onPress={noop} />
        <Button label="Удалить" variant="danger" onPress={noop} />
        <Button label="Недоступно" disabled onPress={noop} />
        <InputPreview label="Имя" placeholder="Введите имя" />
        <InputPreview label="Электронная почта" placeholder="Введите почту" />
        <InputPreview label="Пароль" placeholder="Введите пароль" />
        <ProgramCard
          title="Всё тело"
          durationMinutes={25}
          level="Начальный"
          isFavorite
          onStart={noop}
        />
        <ProgramCard
          title="Сильный корпус"
          durationMinutes={20}
          level="Средний"
          isFavorite={false}
          onStart={noop}
        />
      </ScrollView>
      <View>
        <NavigationBar activeTab="Programs" onTabPress={noop} />
      </View>
      <StatusBar style="auto" />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: spacing.xl, gap: spacing.lg },
  heading: { ...typography.heading, color: colors.text },
});
