/**
 * Doctor directory & profile types.
 * Mirrors `doctorplus-aarif/src/features/doctors/types.ts` 1:1 for `GET /v1/doctors`
 * and `GET /v1/doctors/:doctorId`.
 */

export type ConsultationMode = 'IN_CLINIC' | 'VIDEO';

export type AvailabilityColor = 'GREEN' | 'AMBER' | 'GREY';

export type AvailabilityStatus =
  | 'AVAILABLE'
  | 'AVAILABLE_TODAY'
  | 'AVAILABLE_SOON'
  | 'IN_CONSULTATION'
  | 'UNAVAILABLE';

export interface DoctorAvailability {
  readonly status: AvailabilityStatus;
  readonly statusLabel: string;
  readonly statusColor: AvailabilityColor;
}

export interface DoctorRating {
  readonly avg: number;
  readonly count: number;
}

export interface DoctorClinic {
  readonly clinicId: string;
  readonly clinicName: string;
  readonly area: string;
  readonly city: string;
  readonly latitude?: number | undefined;
  readonly longitude?: number | undefined;
  readonly distanceKm?: number | undefined;
}

export interface Doctor {
  readonly id: string;
  readonly doctorId: string;
  readonly slug: string;
  readonly fullName: string;
  /** Remote photo URL. When empty, a clinical placeholder portrait is shown. */
  readonly profileImage?: string | undefined;
  readonly designation: string;
  readonly specialization: string;
  readonly experienceYears: number;
  readonly verified: boolean;
  readonly availability: DoctorAvailability;
  readonly rating: DoctorRating;
  readonly clinic: DoctorClinic;
  readonly feeInr: number;
  readonly consultationModes: ConsultationMode[];
}

export interface DoctorQualification {
  readonly degree: string;
  readonly institution: string;
  readonly year: number | null;
}

export interface DoctorClinicDetail {
  readonly id: string;
  readonly clinicId: string;
  readonly clinicName: string;
  readonly fullAddress: string;
  readonly area: string;
  readonly city: string;
  readonly latitude?: number | undefined;
  readonly longitude?: number | undefined;
  readonly distanceKm?: number | undefined;
  readonly phone?: string | undefined;
  readonly email?: string | undefined;
  readonly googleMapsUrl?: string | undefined;
  readonly facilities: string[];
}

export interface DoctorConsultationOption {
  readonly type: ConsultationMode;
  readonly title: string;
  readonly description: string;
  readonly feeAmount: number;
  readonly feeDisplay: string;
  readonly durationMinutes: number;
  readonly isAvailable: boolean;
  readonly bookingEnabled: boolean;
}

export interface DoctorScheduleSession {
  readonly session: string;
  readonly startTime: string;
  readonly endTime: string;
}

export interface DoctorScheduleDay {
  readonly day: string;
  readonly isWorking: boolean;
  readonly sessions: DoctorScheduleSession[];
}

export interface DoctorServiceItem {
  readonly serviceId: string;
  readonly name: string;
  readonly description: string;
}

export interface DoctorAffiliation {
  readonly hospitalName: string;
  readonly designation: string;
}

export interface DoctorAward {
  readonly title: string;
  readonly organization: string;
  readonly year: number | null;
}

export interface DoctorProfileDetail {
  readonly id: string;
  readonly doctorId: string;
  readonly slug: string;
  readonly fullName: string;
  readonly profileImage?: string | undefined;
  readonly designation: string;
  readonly specialization: string;
  readonly subSpecializations: string[];
  readonly registrationNumber: string;
  readonly medicalCouncil: string;
  readonly bio: string;
  readonly experienceYears: number;
  readonly experienceDescription: string;
  readonly qualifications: DoctorQualification[];
  readonly languages: string[];
  readonly consultationModes: ConsultationMode[];
  readonly verified: boolean;
  readonly availability: DoctorAvailability & {
    readonly isAcceptingAppointments: boolean;
    readonly availabilityMessage: string;
  };
  readonly clinics: DoctorClinicDetail[];
  readonly consultationOptions: DoctorConsultationOption[];
  readonly timezone: string;
  readonly weeklySchedule: DoctorScheduleDay[];
  readonly services: DoctorServiceItem[];
  readonly conditionsTreated: string[];
  readonly hospitalAffiliations: DoctorAffiliation[];
  readonly awards: DoctorAward[];
  readonly memberships: string[];
  readonly rating: DoctorRating;
}

export interface DoctorListResult {
  readonly items: Doctor[];
  readonly nextCursor: string | null;
}

export interface FetchDoctorsParams {
  readonly spec?: string | undefined;
  readonly q?: string | undefined;
  readonly mode?: string | undefined;
  readonly lat?: number | undefined;
  readonly lng?: number | undefined;
  readonly radiusKm?: number | undefined;
  readonly feeMin?: number | undefined;
  readonly feeMax?: number | undefined;
  readonly sort?: string | undefined;
  readonly cursor?: string | undefined;
  readonly limit?: number | undefined;
  /** 1-based page index used by Redux slice to map `nextCursor -> page + 1` (not sent in HTTP query). */
  readonly page?: number | undefined;
  /** UI-only flag: when GPS is outside the 50km clinic radius (e.g. emulator), fallback to all clinics if 0 nearby. */
  readonly allowGlobalFallback?: boolean | undefined;
}

export type ConsultationModeFilter = 'ALL' | ConsultationMode;

export type AvailabilityFilterOption =
  | 'AVAILABLE_NOW'
  | 'AVAILABLE_TODAY'
  | 'WITHIN_2_HOURS'
  | 'WEEKEND';

export type DistanceFilterOption = 5 | 10 | 20 | 50;

export type RatingFilterOption = 4.5 | 4.0 | 3.5;

export type FeeRangeFilterOption = 'UNDER_300' | '300_500' | '500_1000' | 'ABOVE_1000';

export type DoctorSortOption = 'RELEVANCE' | 'DISTANCE' | 'RATING' | 'EXPERIENCE' | 'FEE_LOW';

export interface DoctorFilterState {
  readonly consultationMode: ConsultationModeFilter;
  readonly availability: readonly AvailabilityFilterOption[];
  readonly distanceKm: DistanceFilterOption | null;
  readonly minRating: RatingFilterOption | null;
  readonly feeRanges: readonly FeeRangeFilterOption[];
}
