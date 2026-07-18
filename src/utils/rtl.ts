import {Alert, I18nManager} from 'react-native';
import type {preferredLanguage} from '../api/types';
import {i18n} from '../i18n';

export function applyUiLanguage(language: preferredLanguage): boolean {
  const shouldRtl = language === 'ar';
  i18n.changeLanguage(language);
  if (I18nManager.isRTL === shouldRtl) {
    return false;
  }
  I18nManager.allowRTL(shouldRtl);
  I18nManager.forceRTL(shouldRtl);
  return true;
}

export function promptRtlRestart(message: string): void {
  Alert.alert(message);
}
