import type {
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import {AppHeader} from '../components/organisms/AppHeader/AppHeader';

export function appStackScreenOptions(
  variant: 'default' | 'modal' = 'default',
): NativeStackNavigationOptions {
  return {
    header: props => <AppHeader {...props} variant={variant} />,
    headerShadowVisible: false,
  };
}
