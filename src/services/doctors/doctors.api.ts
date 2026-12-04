import { apiCall, type ApiCallOptions } from '@/services/api/apiCall';
import { expectRecord, expectString, invalidResponse, isRecord } from '@/services/api/parse';
import type {
  AvailabilityColor,
  AvailabilityStatus,
  ConsultationMode,
  Doctor,
  DoctorAffiliation,
  DoctorAward,
  DoctorClinicDetail,
  DoctorConsultationOption,
  DoctorListResult,
  DoctorProfileDetail,
  DoctorQualification,
  DoctorScheduleDay,
  DoctorScheduleSession,
  DoctorServiceItem,
  FetchDoctorsParams,
} from '@/types/doctors';

/**
 * Doctors endpoint path relative to `EXPO_PUBLIC_API_BASE_URL` (`http://localhost:5000/api`).
 * Mirrors `doctorplus-aarif/src/features/doctors/api/doctors.api.ts`.
 */
export const DOCTORS_PATH = '/v1/doctors';

// --- Safe Runtime Response Parsers --------------------------------------------------------

function expectNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : invalidResponse();
}

function optionalNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function optionalString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function expectBoolean(value: unknown): boolean {
  return typeof value === 'boolean' ? value : invalidResponse();
}

function parseStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === 'string');
}

function parseAvailabilityColor(value: unknown): AvailabilityColor {
  if (value === 'GREEN' || value === 'AMBER' || value === 'GREY') return value;
  return 'GREY';
}

function parseAvailabilityStatus(value: unknown): AvailabilityStatus {
  if (
    value === 'AVAILABLE' ||
    value === 'AVAILABLE_TODAY' ||
    value === 'AVAILABLE_SOON' ||
    value === 'IN_CONSULTATION' ||
    value === 'UNAVAILABLE'
  ) {
    return value;
  }
  return 'UNAVAILABLE';
}

function parseConsultationModes(value: unknown): ConsultationMode[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is ConsultationMode => entry === 'IN_CLINIC' || entry === 'VIDEO',
  );
}

function parseDoctor(value: unknown): Doctor {
  const record = expectRecord(value);
  const availability = expectRecord(record.availability);
  const rating = expectRecord(record.rating);
  const clinic = expectRecord(record.clinic);

  return {
    id: expectString(record.id),
    doctorId: expectString(record.doctorId),
    slug: expectString(record.slug),
    fullName: expectString(record.fullName),
    profileImage: optionalString(record.profileImage),
    designation: expectString(record.designation),
    specialization: expectString(record.specialization),
    experienceYears: expectNumber(record.experienceYears),
    verified: expectBoolean(record.verified),
    availability: {
      status: parseAvailabilityStatus(availability.status),
      statusLabel: expectString(availability.statusLabel),
      statusColor: parseAvailabilityColor(availability.statusColor),
    },
    rating: {
      avg: expectNumber(rating.avg),
      count: expectNumber(rating.count),
    },
    clinic: {
      clinicId: expectString(clinic.clinicId),
      clinicName: expectString(clinic.clinicName),
      area: expectString(clinic.area),
      city: expectString(clinic.city),
      distanceKm:
        typeof clinic.distanceKm === 'number' && Number.isFinite(clinic.distanceKm)
          ? clinic.distanceKm
          : undefined,
    },
    feeInr: expectNumber(record.feeInr),
    consultationModes: parseConsultationModes(record.consultationModes),
  };
}

function parseQualifications(value: unknown): DoctorQualification[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => ({
    degree: optionalString(item.degree),
    institution: optionalString(item.institution),
    year: typeof item.year === 'number' && Number.isFinite(item.year) ? item.year : null,
  }));
}

function parseClinics(value: unknown): DoctorClinicDetail[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => {
    const address = isRecord(item.address) ? item.address : {};
    const location = isRecord(item.location) ? item.location : {};
    const contact = isRecord(item.contact) ? item.contact : {};
    const area = optionalString(address.area);
    const city = optionalString(address.city);
    const fallbackAddress = [optionalString(address.street), area, city].filter(Boolean).join(', ');

    return {
      id: optionalString(item.id, optionalString(item.clinicId)),
      clinicId: optionalString(item.clinicId),
      clinicName: optionalString(item.clinicName),
      fullAddress: optionalString(address.fullAddress, fallbackAddress),
      area,
      city,
      phone: typeof contact.phone === 'string' ? contact.phone : undefined,
      email: typeof contact.email === 'string' ? contact.email : undefined,
      googleMapsUrl:
        typeof location.googleMapsUrl === 'string' ? location.googleMapsUrl : undefined,
      facilities: parseStringArray(item.facilities),
    };
  });
}

function parseConsultationOptions(value: unknown): DoctorConsultationOption[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).flatMap((item) => {
    const type = item.type;
    if (type !== 'IN_CLINIC' && type !== 'VIDEO') return [];
    const fee = isRecord(item.fee) ? item.fee : {};
    const feeAmount = optionalNumber(fee.amount, 0);
    return [
      {
        type,
        title: optionalString(item.title, type === 'IN_CLINIC' ? 'In-Clinic' : 'Video Consult'),
        description: optionalString(item.description),
        feeAmount,
        feeDisplay: optionalString(fee.display, `₹${feeAmount.toLocaleString('en-IN')}`),
        durationMinutes: optionalNumber(item.durationMinutes, 15),
        isAvailable: item.isAvailable !== false,
        bookingEnabled: item.bookingEnabled !== false,
      },
    ];
  });
}

function parseScheduleSessions(value: unknown): DoctorScheduleSession[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => ({
    session: optionalString(item.session),
    startTime: optionalString(item.startTime),
    endTime: optionalString(item.endTime),
  }));
}

function parseWeeklySchedule(value: unknown): DoctorScheduleDay[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => ({
    day: optionalString(item.day),
    isWorking: item.isWorking === true,
    sessions: parseScheduleSessions(item.sessions),
  }));
}

function parseServices(value: unknown): DoctorServiceItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item, idx) => ({
    serviceId: optionalString(item.serviceId, `srv-${String(idx)}`),
    name: optionalString(item.name),
    description: optionalString(item.description),
  }));
}

function parseAffiliations(value: unknown): DoctorAffiliation[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => ({
    hospitalName: optionalString(item.hospitalName),
    designation: optionalString(item.designation),
  }));
}

function parseAwards(value: unknown): DoctorAward[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((item) => ({
    title: optionalString(item.title),
    organization: optionalString(item.organization),
    year: typeof item.year === 'number' && Number.isFinite(item.year) ? item.year : null,
  }));
}

function parseDoctorProfile(value: unknown): DoctorProfileDetail {
  const record = expectRecord(value);
  const profile = expectRecord(record.profile);
  const experience = isRecord(profile.experience) ? profile.experience : {};
  const availability = isRecord(record.availability) ? record.availability : {};
  const consultation = isRecord(record.consultation) ? record.consultation : {};
  const schedule = isRecord(record.schedule) ? record.schedule : {};
  const professional = isRecord(record.professionalDetails) ? record.professionalDetails : {};
  const rating = isRecord(record.rating) ? record.rating : {};

  const experienceYears = optionalNumber(experience.years, 0);

  return {
    id: expectString(record.id),
    doctorId: expectString(record.doctorId),
    slug: optionalString(record.slug),
    fullName: expectString(profile.fullName),
    profileImage: optionalString(profile.profileImage),
    designation: expectString(profile.designation),
    specialization: expectString(profile.specialization),
    subSpecializations: parseStringArray(profile.subSpecializations),
    registrationNumber: optionalString(profile.registrationNumber),
    medicalCouncil: optionalString(profile.medicalCouncil),
    bio: optionalString(profile.bio),
    experienceYears,
    experienceDescription: optionalString(
      experience.description,
      `${String(experienceYears)} years of clinical experience`,
    ),
    qualifications: parseQualifications(profile.qualifications),
    languages: parseStringArray(profile.languages),
    consultationModes: parseConsultationModes(profile.consultationModes),
    verified: profile.verified === true,
    availability: {
      status: parseAvailabilityStatus(availability.status),
      statusLabel: optionalString(availability.statusLabel, 'Available'),
      statusColor: parseAvailabilityColor(availability.statusColor),
      isAcceptingAppointments: availability.isAcceptingAppointments !== false,
      availabilityMessage: optionalString(availability.availabilityMessage),
    },
    clinics: parseClinics(record.clinic),
    consultationOptions: parseConsultationOptions(consultation.consultationOptions),
    timezone: optionalString(schedule.timezone, 'Asia/Kolkata'),
    weeklySchedule: parseWeeklySchedule(schedule.weeklySchedule),
    services: parseServices(record.services),
    conditionsTreated: parseStringArray(record.conditionsTreated),
    hospitalAffiliations: parseAffiliations(professional.hospitalAffiliations),
    awards: parseAwards(professional.awards),
    memberships: parseStringArray(professional.memberships),
    rating: {
      avg: optionalNumber(rating.avg, 0),
      count: optionalNumber(rating.count, 0),
    },
  };
}

// --- Public API Functions -----------------------------------------------------------------

/**
 * Fetches filtered/sorted doctor directory list from `GET /v1/doctors`.
 */
export async function getDoctors(
  params?: FetchDoctorsParams,
  options?: ApiCallOptions,
): Promise<DoctorListResult> {
  const query = { ...params };
  const data = await apiCall<unknown>('GET', DOCTORS_PATH, undefined, {
    ...options,
    params: query,
  });

  if (!isRecord(data) || !Array.isArray(data.items)) {
    return invalidResponse();
  }

  return {
    items: (data.items as unknown[]).map((item) => parseDoctor(item)),
    nextCursor: typeof data.nextCursor === 'string' ? data.nextCursor : null,
  };
}

/**
 * Fetches full doctor profile details from `GET /v1/doctors/:doctorId`.
 */
export async function getDoctorById(
  doctorId: string,
  options?: ApiCallOptions,
): Promise<DoctorProfileDetail> {
  const data = await apiCall<unknown>(
    'GET',
    `${DOCTORS_PATH}/${encodeURIComponent(doctorId)}`,
    undefined,
    options,
  );
  return parseDoctorProfile(data);
}
