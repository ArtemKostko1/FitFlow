import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AdaptiveContent, Button, Input, ScreenContainer } from '../components';
import { useUser } from '../context/UserContext';
import { useForm } from '../hooks/useForm';
import { colors, spacing, typography } from '../theme';

type Props = {
  mode: 'registration' | 'login';
  onSwitch: () => void;
};

const validateEmail = (value: string) => {
  const email = value.trim();
  if (!email) return 'Введите электронную почту';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Введите корректную почту';
  return undefined;
};

export function AuthForm({ mode, onSwitch }: Props) {
  const { register, login } = useUser();
  const isRegistration = mode === 'registration';
  const { values, errors, handleChange, handleSubmit } = useForm(
    { name: '', email: '', password: '' },
    {
      name: (value) => {
        if (!isRegistration) return undefined;
        if (!value.trim()) return 'Введите имя';
        if (value.trim().length < 2) return 'Имя должно содержать минимум 2 символа';
        return undefined;
      },
      email: validateEmail,
      password: (value) => {
        if (!value) return 'Введите пароль';
        if (isRegistration && value.length < 8) return 'Пароль должен содержать минимум 8 символов';
        return undefined;
      },
    },
    (formValues) => {
      const result = isRegistration
        ? register(formValues.name, formValues.email, formValues.password)
        : login(formValues.email, formValues.password);
      if (result === 'duplicate') return { email: 'Пользователь с таким email уже существует' };
      if (result === 'unknown') return { email: 'Пользователь с таким email не существует' };
      if (result === 'password') return { password: 'Неверный пароль' };
      return undefined;
    },
  );

  return (
    <ScreenContainer includeTopInset>
      <AdaptiveContent
        contentContainerStyle={styles.content}
        keyboardAware
        scrollToEndOnKeyboard={false}
      >
        <View style={styles.intro}>
          <Text style={styles.brand}>FitFlow</Text>
          <Text style={styles.title}>
            {isRegistration ? 'Создайте аккаунт' : 'Войдите в аккаунт'}
          </Text>
          <Text style={styles.subtitle}>Начните тренироваться в своём темпе</Text>
        </View>
        <View style={styles.fields}>
          {isRegistration && (
            <Input
              label="Имя"
              placeholder="Введите имя"
              value={values.name}
              onChangeText={(value) => handleChange('name', value)}
              error={errors.name}
            />
          )}
          <Input
            label="Электронная почта"
            placeholder="Введите почту"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={values.email}
            onChangeText={(value) => handleChange('email', value)}
            error={errors.email}
          />
          <Input
            label="Пароль"
            placeholder="Введите пароль"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            value={values.password}
            onChangeText={(value) => handleChange('password', value)}
            error={errors.password}
          />
          <Button label={isRegistration ? 'Зарегистрироваться' : 'Войти'} onPress={handleSubmit} />
          <Pressable onPress={onSwitch} accessibilityRole="link">
            <Text style={styles.link}>
              {isRegistration ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
            </Text>
          </Pressable>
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
  link: { ...typography.body, color: colors.primary, textAlign: 'center' },
});
