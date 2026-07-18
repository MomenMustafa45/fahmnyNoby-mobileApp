import * as Keychain from 'react-native-keychain';

const SERVICE = 'fahmnynoby.auth';

export async function saveTokens(
  accessToken: string,
  refreshToken: string,
): Promise<void> {
  await Keychain.setGenericPassword(
    accessToken,
    refreshToken,
    {service: SERVICE, accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED},
  );
}

export async function loadTokens(): Promise<{
  accessToken: string;
  refreshToken: string;
} | null> {
  const credentials = await Keychain.getGenericPassword({service: SERVICE});
  if (!credentials) {
    return null;
  }
  return {
    accessToken: credentials.username,
    refreshToken: credentials.password,
  };
}

export async function clearTokens(): Promise<void> {
  await Keychain.resetGenericPassword({service: SERVICE});
}
