import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Alert, ScrollView, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {CompositeScreenProps} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {Button} from '../../components/atoms/Button/Button';
import {Text} from '../../components/atoms/Text/Text';
import {HomeScreenHeader} from '../../components/organisms/HomeScreenHeader/HomeScreenHeader';
import {SettingsRow} from '../../components/molecules/SettingsRow/SettingsRow';
import {designAssets} from '../../assets/design/designAssets';
import {queryKeys} from '../../constants/queryKeys';
import {useAppTheme} from '../../hooks/useAppTheme';
import {usersApi} from '../../services/usersApi';
import {useAuthStore} from '../../store/authStore';
import {useThemeStore} from '../../store/themeStore';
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
  const {colors, spacing, isDark} = useAppTheme();
  const user = useAuthStore(s => s.user);
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const isBanned = useAuthStore(s => s.isBanned);
  const logout = useAuthStore(s => s.logout);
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
      <View style={[styles.flex, {backgroundColor: colors.background}]}>
        <HomeScreenHeader navigation={navigation} />
        <View style={{padding: spacing.lg, gap: spacing.md}}>
          <Text variant="title">{t('auth.loginRequired')}</Text>
          <Button title={t('auth.login')} onPress={() => navigation.navigate('Login')} />
          <Button
            title={t('auth.continueAsGuest')}
            variant="ghost"
            onPress={() => navigation.navigate('Home')}
          />
        </View>
      </View>
    );
  }

  if (isBanned) {
    return (
      <View style={[styles.flex, {backgroundColor: colors.background, padding: spacing.lg}]}>
        <Text>{t('auth.banned')}</Text>
      </View>
    );
  }

  const toggleDarkMode = (enabled: boolean) => {
    void setThemePreference(enabled ? 'dark' : 'light');
  };

  return (
    <View style={[styles.flex, {backgroundColor: colors.background}]}>
      <HomeScreenHeader navigation={navigation} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.xxxl,
        }}>
        <Text variant="heading" style={{marginTop: spacing.md, marginBottom: spacing.sm}}>
          {t('profile.settingsTitle')}
        </Text>
        <View style={[styles.divider, {backgroundColor: colors.border}]} />

        <SettingsRow
          label={t('profile.appearanceToggle')}
          iconSource={designAssets.iconMoon}
          switchValue={isDark}
          onSwitchChange={toggleDarkMode}
          showChevron={false}
        />

        <SettingsRow
          label={t('notifications.title')}
          iconSource={designAssets.iconEdit}
          onPress={() => navigation.navigate('Notifications')}
        />

        <SettingsRow
          label={t('profile.language')}
          iconSource={designAssets.iconDocument}
          onPress={() =>
            Alert.alert(t('profile.language'), undefined, [
              {
                text: t('profile.english'),
                onPress: () => updateLanguage.mutate('en'),
              },
              {
                text: t('profile.arabic'),
                onPress: () => updateLanguage.mutate('ar'),
              },
              {text: t('common.cancel'), style: 'cancel'},
            ])
          }
        />

        {profile?.authProvider === 'local' ? (
          <SettingsRow
            label={t('profile.changePassword')}
            iconSource={designAssets.iconPassword}
            onPress={() =>
              Toast.show({type: 'info', text1: t('profile.localOnlyPassword')})
            }
          />
        ) : null}

        <SettingsRow
          label={t('profile.privacy')}
          iconSource={designAssets.iconShield}
          onPress={() =>
            Toast.show({type: 'info', text1: t('profile.privacyComingSoon')})
          }
        />

        <SettingsRow
          label={t('profile.terms')}
          iconSource={designAssets.iconDocument}
          onPress={() =>
            Toast.show({type: 'info', text1: t('profile.termsComingSoon')})
          }
        />

        <SettingsRow
          label={t('auth.logout')}
          iconSource={designAssets.iconLogout}
          destructive
          showChevron={false}
          onPress={() => void logout()}
        />

        <View style={{marginTop: spacing.lg}}>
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
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginBottom: 4,
  },
});
