import type { RootState } from '@/store/store';

export const selectAuth = (state: RootState) => state.auth;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectAccessToken = (state: RootState) => state.auth.accessToken;
export const selectAuthPermissions = (state: RootState) => state.auth.permissions;
export const selectPatientProfile = (state: RootState) => state.auth.profile;
export const selectProfileStatus = (state: RootState) => state.auth.profileStatus;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.status === 'authenticated' && state.auth.user !== null;
