import {NavigationContainer, type LinkingOptions, DarkTheme, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useEffect} from 'react';
import {ActivityIndicator, Linking, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {SongPlayerScreen} from '../screens/player/SongPlayerScreen';
import {SingerProfileScreen} from '../screens/discovery/SingerProfileScreen';
import {NotificationsScreen} from '../screens/notifications/NotificationsScreen';
import {LoginScreen} from '../screens/auth/LoginScreen';
import {RegisterScreen} from '../screens/auth/RegisterScreen';
import {ForgotPasswordScreen} from '../screens/auth/ForgotPasswordScreen';
import {useAuthStore} from '../store/authStore';
import {usersApi} from '../services/usersApi';
import {OAUTH_DEEP_LINK_SCHEME, OAUTH_CALLBACK_PATH} from '../constants/config';
import {MainTabNavigator} from './MainTabNavigator';
import {appStackScreenOptions} from './headerOptions';
import {useAppTheme} from '../hooks/useAppTheme';
import type {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [`${OAUTH_DEEP_LINK_SCHEME}://`],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
        },
      },
      SongPlayer: 'song/:songId',
    },
  },
};

function parseCallbackParams(url: string): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  const queryStart = url.indexOf('?');
  const query = queryStart >= 0 ? url.slice(queryStart + 1) : '';
  const pairs = query.split('&');
  let accessToken: string | null = null;
  let refreshToken: string | null = null;
  for (const pair of pairs) {
    const [rawKey, rawValue] = pair.split('=');
    const key = decodeURIComponent(rawKey ?? '');
    const value = decodeURIComponent(rawValue ?? '');
    if (key === 'accessToken') {
      accessToken = value;
    }
    if (key === 'refreshToken') {
      refreshToken = value;
    }
  }
  return {accessToken, refreshToken};
}

async function handleOAuthCallback(url: string) {
  if (!url.includes(OAUTH_CALLBACK_PATH)) {
    return;
  }
  const {accessToken, refreshToken} = parseCallbackParams(url);
  if (!accessToken || !refreshToken) {
    return;
  }
  await useAuthStore.getState().setTokens(accessToken, refreshToken);
  const user = await usersApi.getMe();
  await useAuthStore.getState().setSession(user, accessToken, refreshToken);
}

export function RootNavigator() {
  const {t} = useTranslation();
  const {colors, isDark} = useAppTheme();
  const hydrate = useAuthStore(s => s.hydrate);
  const isHydrated = useAuthStore(s => s.isHydrated);
  const isBanned = useAuthStore(s => s.isBanned);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onUrl = ({url}: {url: string}) => {
      void handleOAuthCallback(url);
    };
    const sub = Linking.addEventListener('url', onUrl);
    void Linking.getInitialURL().then(url => {
      if (url) {
        void handleOAuthCallback(url);
      }
    });
    return () => sub.remove();
  }, []);

  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.background,
          text: colors.text,
          border: colors.border,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.background,
          text: colors.text,
          border: colors.border,
        },
      };

  if (!isHydrated) {
    return (
      <View style={[styles.loading, {backgroundColor: colors.background}]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking} theme={navTheme}>
      <Stack.Navigator screenOptions={appStackScreenOptions('default')}>
        <Stack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="SongPlayer"
          component={SongPlayerScreen}
          options={{title: t('player.nowPlaying')}}
        />
        <Stack.Screen
          name="SingerProfile"
          component={SingerProfileScreen}
          options={{title: t('singers.title')}}
        />
        <Stack.Screen
          name="Notifications"
          component={NotificationsScreen}
          options={{title: t('notifications.title')}}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            ...appStackScreenOptions('modal'),
            title: t('auth.login'),
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{
            ...appStackScreenOptions('modal'),
            title: t('auth.register'),
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{
            ...appStackScreenOptions('modal'),
            title: t('auth.forgotPassword'),
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
      {isBanned ? (
        <View style={styles.banner}>
          {/* Banned state surfaced on next protected action; store flag set on hydrate */}
        </View>
      ) : null}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    display: 'none',
  },
});
