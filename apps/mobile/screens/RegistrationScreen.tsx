import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Input, ScreenContainer } from '../components';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Registration'>;

export function RegistrationScreen({ navigation }: Props) {
  const [headerHeight, setHeaderHeight] = useState(0);

  return (
    <ScreenContainer includeTopInset>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={[styles.balance, { minHeight: headerHeight }]}>
            <View
              style={styles.intro}
              onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
            >
              <Text style={styles.brand}>FitFlow</Text>
              <Text style={styles.title}>Создайте аккаунт</Text>
              <Text style={styles.subtitle}>Начните тренироваться в своём темпе</Text>
            </View>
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
          <View style={[styles.balance, { minHeight: headerHeight }]} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1 },
  balance: { flexGrow: 1, flexBasis: 0 },
  intro: { gap: spacing.sm, paddingTop: spacing.xxxxl, paddingBottom: spacing.xl },
  brand: { ...typography.heading, color: colors.primary },
  title: { ...typography.subtitle, color: colors.text },
  subtitle: { ...typography.caption, color: colors.textSecondary },
  fields: { gap: spacing.xl },
});
