import {useCallback} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {useAuthStore} from '../store/authStore';
import type {RootStackParamList} from '../navigation/types';

export function useRequireAuth() {
  const {t} = useTranslation();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return useCallback(
    (onAuthed: () => void) => {
      if (isAuthenticated) {
        onAuthed();
        return;
      }
      Toast.show({type: 'info', text1: t('auth.loginRequired')});
      navigation.navigate('Login');
    },
    [isAuthenticated, navigation, t],
  );
}
