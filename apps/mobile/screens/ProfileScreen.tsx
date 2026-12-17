import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet, Text, View } from 'react-native';

import {
  AdaptiveContent,
  Button,
  NavigationBar,
  ProfileInfoCard,
  ScreenContainer,
} from '../components';
import { userProfile } from '../data/profile';
import { programLevelLabels } from '../data/programs';
import type { RootStackParamList } from '../navigation/types';
import { colors, dimensions, spacing, typography } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  return (
    <ScreenContainer
      footer={<NavigationBar activeTab="Profile" onTabPress={(tab) => navigation.replace(tab)} />}
    >
      <AdaptiveContent contentContainerStyle={styles.content}>
        <View style={[styles.card, styles.identity]}>
          <View style={styles.avatar}>
            <Image
              source={require('../assets/navigation/user.png')}
              style={styles.avatarIcon}
              accessible={false}
            />
          </View>
          <View style={styles.identityText}>
            <Text style={styles.name}>{userProfile.name}</Text>
            <Text style={styles.email}>{userProfile.email}</Text>
          </View>
        </View>
        <Text style={styles.heading}>Мои тренировки</Text>
        <View style={[styles.card, styles.info]}>
          <ProfileInfoCard
            label="Уровень подготовки"
            value={programLevelLabels[userProfile.level]}
          />
          <ProfileInfoCard label="Цель тренировок" value={userProfile.goal} />
        </View>
        <View style={styles.action}>
          <Button
            label="Выйти из аккаунта"
            variant="danger"
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Registration' }] })}
          />
        </View>
      </AdaptiveContent>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingVertical: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: dimensions.borderRadius,
    padding: dimensions.cardPadding,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatar: {
    width: dimensions.avatarSize,
    height: dimensions.avatarSize,
    borderRadius: dimensions.borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.avatarBackground,
  },
  avatarIcon: { width: spacing.xxl, height: spacing.xxl, tintColor: colors.primary },
  identityText: { flex: 1, gap: spacing.xs },
  name: { ...typography.subtitle, color: colors.text },
  email: { ...typography.caption, color: colors.textSecondary },
  heading: {
    ...typography.subtitle,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  info: { gap: spacing.lg },
  action: { marginTop: 'auto', paddingTop: spacing.xxl },
});
