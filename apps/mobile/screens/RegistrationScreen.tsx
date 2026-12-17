import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { AdaptiveContent, Button, Input, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

export function RegistrationScreen({ navigation }: Props) {
  return (
    <ScreenContainer includeTopInset>
      <AdaptiveContent
        contentContainerStyle={styles.content}
        keyboardAware
        scrollToEndOnKeyboard={false}
      >
        <View style={styles.intro}>
          <Text style={styles.brand}>FitFlow</Text>
          <Text style={styles.title}>Создайте аккаунт</Text>
          <Text style={styles.subtitle}>Начните тренироваться в своём темпе</Text>
        </View>
        <View style={styles.fields}>
          <Input label="Имя" placeholder="Введите имя" />
          <Input
            label="Электронная почта"
            placeholder="Введите почту"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Input
            label="Пароль"
            placeholder="Введите пароль"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Button
            label="Зарегистрироваться"
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Programs' }] })}
          />
        </View>
      </AdaptiveContent>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: spacing.sm },
  intro: { gap: spacing.sm, paddingTop: spacing.xxl, paddingBottom: spacing.lg },
  brand: { ...typography.heading, color: colors.primary },
  title: { ...typography.subtitle, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  fields: { gap: spacing.lg },
});
