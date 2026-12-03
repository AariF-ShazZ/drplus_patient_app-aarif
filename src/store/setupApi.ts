import { bindAuthStore } from '@/services/api/api';

import { logoutUser, refreshAccessToken } from './slices/auth/auth.thunks';
import type { AppStore } from './store';

/**
 * Binds the live Redux store to the Axios instance so Bearer tokens and 401 refreshes
 * work without circular imports. Mirrors `doctorplus-aarif/src/app/setupApi.ts`.
 */
export function setupApi(store: AppStore): void {
  bindAuthStore({
    getAccessToken: () => store.getState().auth.accessToken,
    refreshAccessToken: async () => {
      const result = await store.dispatch(refreshAccessToken()).unwrap();
      return result.accessToken;
    },
    logout: () => {
      void store.dispatch(logoutUser());
    },
  });
}
