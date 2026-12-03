import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  fetchPatientProfile,
  fetchSession,
  loginUser,
  logoutUser,
  refreshAccessToken,
} from './auth.thunks';
import type { AuthSessionPayload, AuthSliceState } from './auth.types';

const initialState: AuthSliceState = {
  status: 'idle',
  accessToken: null,
  user: null,
  permissions: [],
  profile: null,
  profileStatus: 'idle',
};

function applySession(state: AuthSliceState, session: AuthSessionPayload): void {
  state.status = 'authenticated';
  state.accessToken = session.accessToken;
  state.user = session.user;
  state.permissions = [...session.permissions];
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionAccepted(state, action: PayloadAction<AuthSessionPayload>) {
      applySession(state, action.payload);
    },
    tokenHydrated(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        applySession(state, action.payload);
        state.profile = null;
        state.profileStatus = 'idle';
      })
      .addCase(loginUser.rejected, (state) => {
        state.status = 'unauthenticated';
        state.accessToken = null;
        state.user = null;
        state.permissions = [];
        state.profile = null;
        state.profileStatus = 'idle';
      })
      .addCase(fetchSession.pending, (state) => {
        if (state.status !== 'authenticated') {
          state.status = 'loading';
        }
      })
      .addCase(fetchSession.fulfilled, (state, action) => {
        if (action.payload === null) {
          state.status = 'unauthenticated';
          state.accessToken = null;
          state.user = null;
          state.permissions = [];
          state.profile = null;
          state.profileStatus = 'idle';
          return;
        }
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.permissions = [...action.payload.permissions];
      })
      .addCase(fetchSession.rejected, (state) => {
        state.status = 'error';
      })
      .addCase(fetchPatientProfile.pending, (state) => {
        state.profileStatus = 'loading';
      })
      .addCase(fetchPatientProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.profileStatus = 'succeeded';
        state.user = {
          id: action.payload.id,
          displayName: action.payload.displayName,
        };
      })
      .addCase(fetchPatientProfile.rejected, (state) => {
        state.profileStatus = 'failed';
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
      })
      .addCase(logoutUser.fulfilled, () => ({ ...initialState, status: 'unauthenticated' }))
      .addCase(logoutUser.rejected, () => ({ ...initialState, status: 'unauthenticated' }));
  },
});

export const { sessionAccepted, tokenHydrated } = authSlice.actions;
export const authReducer = authSlice.reducer;
export { initialState as authInitialState };
