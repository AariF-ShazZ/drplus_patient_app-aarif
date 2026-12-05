import type { Doctor, DoctorProfileDetail } from '@/types/doctors';

export type DoctorsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/**
 * Redux state for Doctor Discovery (`GET /v1/doctors`) and Doctor Details (`GET /v1/doctors/:doctorId`).
 * Includes cursor-based page mapping (`cursorsByPage`, `knownMaxPage`, `exactTotalItems`)
 * so Previous/Next, page buttons, and dynamic `limit` changes work seamlessly.
 */
export interface DoctorsSliceState {
  readonly status: DoctorsStatus;
  readonly items: Doctor[];
  readonly nextCursor: string | null;
  readonly cursorsByPage: Record<number, string | undefined>;
  readonly knownMaxPage: number;
  readonly exactTotalItems: number | null;
  readonly querySignature: string;
  readonly activeRequestId: string | null;
  readonly errorMessage: string | null;
  readonly selectedDoctorId: string | null;
  readonly selectedDoctor: DoctorProfileDetail | null;
  readonly detailStatus: DoctorsStatus;
  readonly detailErrorMessage: string | null;
}
