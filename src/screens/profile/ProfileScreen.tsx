import {ReactNode} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {Avatar} from '../../components/atoms/Avatar/Avatar';
import {Button} from '../../components/atoms/Button/Button';
import {Text} from '../../components/atoms/Text/Text';
import {ScreenContainer} from '../../components/templates/ScreenContainer/ScreenContainer';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {usersApi} from '../../services/usersApi';
import {useAuthStore} from '../../store/authStore';
import {useThemeStore, type ThemePreference} from '../../store/themeStore';
import {applyUiLanguage, promptRtlRestart} from '../../utils/rtl';
import {getApiErrorMessage} from '../../utils/apiError';
import type {MainTabParamList, RootStackParamList} from '../../navigation/types';
import type {preferredLanguage} from '../../api/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ProfileScreen({navigation}: Props) {
  const {t} = useTranslation();
  const insets = useSafeAreaInsets();
  const {colors, spacing, radii} = useAppTheme();
  const user = useAuthStore(s => s.user);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const isBanned = useAuthStore(s => s.isBanned);
  const logout = useAuthStore(s => s.logout);
  const themePreference = useThemeStore(s => s.preference);
  const setThemePreference = useThemeStore(s => s.setPreference);
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: usersApi.getMe,
    enabled: isAuthenticated,
  });

  const profile = meQuery.data ?? user;

  const updateLanguage = useMutation({
    mutationFn: (language: preferredLanguage) =>
      usersApi.updateMe({preferredLanguage: language}),
    onSuccess: data => {
      useAuthStore.setState({user: data});
      const needsRestart = applyUiLanguage(data.preferredLanguage);
      void queryClient.invalidateQueries({queryKey: queryKeys.me});
      if (needsRestart) {
        promptRtlRestart(t('profile.rtlRestart'));
      }
    },
    onError: error =>
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      }),
  });

  const deleteAccount = useMutation({
    mutationFn: usersApi.deleteAccount,
    onSuccess: async () => {
      await logout();
    },
  });

  if (!isAuthenticated) {
    return (
      <ScreenContainer scroll style={{paddingTop: insets.top}}>
        <Text variant="title">{t('auth.loginRequired')}</Text>
        <ThemePreferencePicker
          value={themePreference}
          onChange={setThemePreference}
        />
        <Button title={t('auth.login')} onPress={() => navigation.navigate('Login')} />
        <Button
          title={t('auth.continueAsGuest')}
          variant="ghost"
          onPress={() => navigation.navigate('Home')}
        />
      </ScreenContainer>
    );
  }

  if (isBanned) {
    return (
      <ScreenContainer scroll>
        <Text>{t('auth.banned')}</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll bottomExtra={spacing.md}>
      <View style={{gap: spacing.md}}>
      <View style={[styles.header, {alignItems: 'center', marginBottom: spacing.md}]}>
        <Avatar uri={profile?.photoUrl} size={96} borderWidth={2} />
        <Text variant="heading" style={{marginTop: spacing.md}}>
          {profile?.name}
        </Text>
        <Text variant="caption">{profile?.email}</Text>
      </View>

      <Section title={t('profile.sectionAccount')}>
        <Button
          title={t('notifications.title')}
          variant="secondary"
          onPress={() => navigation.navigate('Notifications')}
        />
        <Button title={t('auth.logout')} variant="secondary" onPress={() => void logout()} />
      </Section>

      <Section title={t('profile.sectionPreferences')}>
        <Text variant="label">{t('profile.appearance')}</Text>
        <ThemePreferencePicker
          value={themePreference}
          onChange={setThemePreference}
        />
        <Text variant="label">{t('profile.language')}</Text>
        <View style={styles.langRow}>
          <Button
            title={t('profile.english')}
            variant={profile?.preferredLanguage === 'en' ? 'primary' : 'secondary'}
            onPress={() => updateLanguage.mutate('en')}
            loading={updateLanguage.isPending && profile?.preferredLanguage !== 'en'}
            disabled={updateLanguage.isPending}
            style={styles.langBtn}
          />
          <Button
            title={t('profile.arabic')}
            variant={profile?.preferredLanguage === 'ar' ? 'primary' : 'secondary'}
            onPress={() => updateLanguage.mutate('ar')}
            loading={updateLanguage.isPending && profile?.preferredLanguage !== 'ar'}
            disabled={updateLanguage.isPending}
            style={styles.langBtn}
          />
        </View>
        {profile?.authProvider === 'local' ? (
          <Text variant="caption" muted>
            {t('profile.localOnlyPassword')}
          </Text>
        ) : null}
      </Section>

      <Section title={t('profile.sectionDanger')}>
        <Button
          title={t('profile.deleteAccount')}
          variant="destructive"
          onPress={() =>
            Alert.alert(t('profile.deleteAccount'), t('profile.deleteConfirm'), [
              {text: t('common.cancel'), style: 'cancel'},
              {
                text: t('common.delete'),
                style: 'destructive',
                onPress: () => deleteAccount.mutate(),
              },
            ])
          }
        />
      </Section>
      </View>
    </ScreenContainer>
  );
}

function ThemePreferencePicker({
  value,
  onChange,
}: {
  value: ThemePreference;
  onChange: (p: ThemePreference) => void;
}) {
  const {t} = useTranslation();
  const options: {id: ThemePreference; label: string}[] = [
    {id: 'light', label: t('profile.themeLight')},
    {id: 'dark', label: t('profile.themeDark')},
    {id: 'system', label: t('profile.themeSystem')},
  ];
  return (
    <View style={styles.langRow}>
      {options.map(opt => (
        <Button
          key={opt.id}
          title={opt.label}
          variant={value === opt.id ? 'primary' : 'secondary'}
          onPress={() => void onChange(opt.id)}
          style={styles.langBtn}
        />
      ))}
    </View>
  );
}

function Section({title, children}: {title: string; children: ReactNode}) {
  const {colors, spacing, radii} = useAppTheme();
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radii.lg,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: colors.border,
        padding: spacing.md,
        gap: spacing.sm,
      }}>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  guest: {
    flex: 1,
    gap: 12,
  },
  header: {},
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  langBtn: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 96,
  },
});
