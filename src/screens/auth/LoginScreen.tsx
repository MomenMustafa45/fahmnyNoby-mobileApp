import {yupResolver} from '@hookform/resolvers/yup';
import {useMutation} from '@tanstack/react-query';
import {Controller, useForm} from 'react-hook-form';
import {Linking, StyleSheet, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import * as yup from 'yup';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {AuthScreenLayout} from '../../components/molecules/AuthScreenLayout/AuthScreenLayout';
import {Button} from '../../components/atoms/Button/Button';
import {Input} from '../../components/atoms/Input/Input';
import {Text} from '../../components/atoms/Text/Text';
import {useAppTheme} from '../../hooks/useAppTheme';
import {authApi} from '../../services/authApi';
import {useAuthStore} from '../../store/authStore';
import {getApiErrorMessage} from '../../utils/apiError';
import type {RootStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({navigation}: Props) {
  const {t} = useTranslation();
  const {colors, spacing} = useAppTheme();
  const setSession = useAuthStore(s => s.setSession);

  const schema = yup.object({
    email: yup.string().email(t('validation.email')).required(),
    password: yup.string().min(8, t('validation.minPassword')).required(),
  });

  type FormValues = yup.InferType<typeof schema>;

  const {control, handleSubmit, formState} = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {email: '', password: ''},
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async session => {
      await setSession(
        session.user,
        session.accessToken,
        session.refreshToken,
      );
      navigation.goBack();
    },
    onError: error => {
      Toast.show({
        type: 'error',
        text1: getApiErrorMessage(error, t('common.error')),
      });
    },
  });

  return (
    <AuthScreenLayout
      title={t('auth.login')}
      subtitle={t('auth.loginSubtitle')}>
      <Controller
        control={control}
        name="email"
        render={({field: {onChange, onBlur, value}}) => (
          <Input
            label={t('auth.email')}
            autoCapitalize="none"
            keyboardType="email-address"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            error={formState.errors.email?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({field: {onChange, onBlur, value}}) => (
          <Input
            label={t('auth.password')}
            secureTextEntry
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            error={formState.errors.password?.message}
          />
        )}
      />
      <View style={[styles.links, {marginVertical: spacing.sm}]}>
        <Text
          onPress={() => navigation.navigate('ForgotPassword')}
          style={{color: colors.text, textAlign: 'right'}}>
          {t('auth.forgotPassword')}
        </Text>
      </View>
      <Button
        title={t('auth.login')}
        loading={loginMutation.isPending}
        onPress={handleSubmit(v => loginMutation.mutate(v))}
      />
      <View style={styles.dividerRow}>
        <View style={[styles.divider, {backgroundColor: colors.border}]} />
        <Text variant="caption" muted>
          {t('auth.orContinueWith')}
        </Text>
        <View style={[styles.divider, {backgroundColor: colors.border}]} />
      </View>
      <Button
        title={t('auth.google')}
        variant="secondary"
        onPress={() => void Linking.openURL(authApi.getGoogleAuthUrl())}
      />
      <Button
        title={t('auth.facebook')}
        variant="secondary"
        onPress={() => void Linking.openURL(authApi.getFacebookAuthUrl())}
      />
      <Button
        title={t('auth.continueAsGuest')}
        variant="ghost"
        onPress={() => navigation.goBack()}
      />
      <Text
        style={{textAlign: 'center', marginTop: spacing.md, color: colors.textSecondary}}>
        {t('auth.noAccount')}{' '}
        <Text onPress={() => navigation.navigate('Register')} style={{color: colors.link}}>
          {t('auth.register')}
        </Text>
      </Text>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  links: {
    gap: 12,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 16,
  },
  divider: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
});
