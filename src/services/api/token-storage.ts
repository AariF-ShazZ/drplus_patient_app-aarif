import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'drplus_access_token';
const REFRESH_TOKEN_KEY = 'drplus_refresh_token';

/**
 * Encrypted hardware-backed token storage on iOS (Keychain) and Android (Keystore).
 * On Web, this is intentionally a no-op (tokens stay in Redux memory + HttpOnly cookies,
 * never `localStorage` / `sessionStorage`, matching the DrPlus web security model).
 */
export async function saveStoredTokens(tokens: {
  accessToken: string;
  refreshToken?: string | undefined;
}): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
    if (tokens.refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    }
  } catch {
    // Ignore keychain availability errors on unsupported simulators; Redux memory remains active.
  }
}

export async function loadStoredTokens(): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  if (Platform.OS === 'web') {
    return { accessToken: null, refreshToken: null };
  }
  try {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ]);
    return { accessToken, refreshToken };
  } catch {
    return { accessToken: null, refreshToken: null };
  }
}

export async function clearStoredTokens(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  } catch {
    // Ignore cleanup errors
  }
}
