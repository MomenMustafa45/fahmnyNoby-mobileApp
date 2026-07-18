import {useEffect} from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {GlobalAudioPlayer} from './src/components/organisms/GlobalAudioPlayer/GlobalAudioPlayer';
import {RootNavigator} from './src/navigation/RootNavigator';
import {usePushTokenRegistration} from './src/hooks/usePushTokenRegistration';
import {useAppTheme} from './src/hooks/useAppTheme';
import {useThemeStore} from './src/store/themeStore';
import './src/i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppShell() {
  usePushTokenRegistration();
  const hydrateTheme = useThemeStore(s => s.hydrate);
  const {colors, isDark} = useAppTheme();

  useEffect(() => {
    void hydrateTheme();
  }, [hydrateTheme]);

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <GlobalAudioPlayer />
      <RootNavigator />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AppShell />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
