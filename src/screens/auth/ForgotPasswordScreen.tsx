import {yupResolver} from '@hookform/resolvers/yup';
import {useMutation} from '@tanstack/react-query';
import {Controller, useForm} from 'react-hook-form';
import {useTranslation} from 'react-i18next';
import * as yup from 'yup';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {AuthScreenLayout} from '../../components/molecules/AuthScreenLayout/AuthScreenLayout';
import {Button} from '../../components/atoms/Button/Button';
import {Input} from '../../components/atoms/Input/Input';
import {Text} from '../../components/atoms/Text/Text';
import {authApi} from '../../services/authApi';
import {getApiErrorMessage} from '../../utils/apiError';
import type {RootStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({navigation}: Props) {
  const {t} = useTranslation();

  const schema = yup.object({
    email: yup.string().email(t('validation.email')).required(),
  });

  type FormValues = yup.InferType<typeof schema>;

  const {control, handleSubmit, formState} = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: {email: ''},
  });

  const mutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      Toast.show({type: 'success', text1: t('auth.forgotSent')});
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
    <AuthScreenLayout title={t('auth.forgotPassword')}>
      <Text muted>{t('auth.forgotHint')}</Text>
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
      <Button
        title={t('auth.forgotPassword')}
        loading={mutation.isPending}
        onPress={handleSubmit(v => mutation.mutate(v))}
      />
    </AuthScreenLayout>
  );
}
