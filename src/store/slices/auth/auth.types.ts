import type { AuthUserDto, PatientProfile } from '@/services/auth';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export type ProfileLoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/**
 * Redux `auth` slice state — mirrors `doctorplus-aarif/src/app/store/slices/auth/auth.types.ts`
 * plus profile loading status for the mobile Profile tab (`/v1/auth/me`).
 */
export interface AuthSliceState {
  status: AuthStatus;
  accessToken: string | null;
  user: AuthUserDto | null;
  permissions: string[];
  profile: PatientProfile | null;
  profileStatus: ProfileLoadStatus;
}

export interface AuthSessionPayload {
  readonly user: AuthUserDto;
  readonly permissions: readonly string[];
  readonly accessToken: string;
}
