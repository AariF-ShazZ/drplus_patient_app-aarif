import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';

import { env } from '@/services/api/env';

import { sessionEnded } from './session';
import { authReducer } from './slices/auth/auth.slice';
import { doctorsReducer } from './slices/doctors/doctors.slice';

const appReducer = combineReducers({
  auth: authReducer,
  doctors: doctorsReducer,
});

export type RootState = ReturnType<typeof appReducer>;

const rootReducer = (state: RootState | undefined, action: UnknownAction): RootState => {
  if (sessionEnded.match(action)) {
    const reset = appReducer(undefined, action);
    return {
      ...reset,
      auth: {
        ...reset.auth,
        status: 'unauthenticated',
      },
    };
  }
  return appReducer(state, action);
};

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    ...(preloadedState ? { preloadedState: preloadedState as RootState } : {}),
    devTools: env.isDevelopment,
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
