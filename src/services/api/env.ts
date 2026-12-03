import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_API_BASE_URL = 'http://localhost:5000/api';
const DEFAULT_TIMEOUT_MS = 15_000;

/**
 * Resolves the configured API base URL so `http://localhost:5000/api` works seamlessly across:
 * - Web (`http://localhost:5000/api`)
 * - Physical phones on Expo Go over Wi-Fi (rewrites `localhost` to Metro's LAN IP, e.g. `192.168.x.x`)
 * - Android Studio Emulator (falls back to `10.0.2.2` host loopback if LAN IP is unavailable)
 * - iOS Simulator (`localhost` points to Mac host)
 */
function resolveApiBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');

  if (Platform.OS === 'web') {
    return trimmed;
  }

  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed);
  if (!isLocalhost) {
    return trimmed;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const metroHost = hostUri?.split(':')[0]?.trim();

  if (metroHost && metroHost !== 'localhost' && metroHost !== '127.0.0.1') {
    return trimmed.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/i, `//${metroHost}`);
  }

  if (Platform.OS === 'android') {
    return trimmed.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/i, '//10.0.2.2');
  }

  return trimmed;
}

const configuredUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  process.env.VITE_API_BASE_URL ??
  DEFAULT_API_BASE_URL;

export const env = {
  apiBaseUrl: resolveApiBaseUrl(configuredUrl),
  apiTimeoutMs: DEFAULT_TIMEOUT_MS,
  isDevelopment: __DEV__,
} as const;
