import type { Doctor, DoctorProfileDetail } from '@/types/doctors';

export type DoctorsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/**
 * Redux state for Doctor Discovery (`GET /v1/doctors`) and Doctor Details (`GET /v1/doctors/:doctorId`).
 * Mirrors `doctorplus-aarif/src/features/doctors/state/doctors.types.ts`.
 */
export interface DoctorsSliceState {
  readonly status: DoctorsStatus;
  readonly items: Doctor[];
  readonly nextCursor: string | null;
  readonly errorMessage: string | null;
  readonly selectedDoctorId: string | null;
  readonly selectedDoctor: DoctorProfileDetail | null;
  readonly detailStatus: DoctorsStatus;
  readonly detailErrorMessage: string | null;
}
