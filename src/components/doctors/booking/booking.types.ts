import { LOCATION_COORDS } from '@/constants/doctors-filters';
import type { ConsultationMode, Doctor, DoctorProfileDetail } from '@/types/doctors';

export type BookingDayId = 'today' | 'tomorrow' | 'next_day';
export type InClinicSessionId = 'morning' | 'afternoon' | 'evening';

export interface BookingClinicOption {
  readonly clinicId: string;
  readonly clinicName: string;
  readonly areaCity: string;
  readonly latitude?: number | undefined;
  readonly longitude?: number | undefined;
}

/**
 * Normalized doctor summary accepted by `<BookAppointmentModal />` whether opened
 * from a directory `DoctorCard` (`Doctor`) or from `/doctors/[id]` (`DoctorProfileDetail`).
 */
export interface BookingDoctorTarget {
  readonly doctorId: string;
  readonly fullName: string;
  readonly designation: string;
  readonly specialization: string;
  readonly profileImage?: string | undefined;
  readonly verified: boolean;
  readonly clinics: readonly BookingClinicOption[];
  readonly inClinicAvailable: boolean;
  readonly videoAvailable: boolean;
  readonly inClinicFeeDisplay: string;
  readonly videoFeeDisplay: string;
  readonly durationMinutes: number;
}

export interface QueuePreviewMetrics {
  readonly currentServingToken: string;
  readonly nextTokenNumber: string;
  readonly peopleAhead: number;
  readonly estimatedWaitMinutes: number;
}

export interface BookingConfirmationPreview {
  readonly mode: ConsultationMode;
  readonly referenceCode: string;
  readonly dayLabel: string;
  readonly feeDisplay: string;
  /** Populated when `mode === 'IN_CLINIC'`. */
  readonly clinic?: BookingClinicOption | undefined;
  readonly sessionLabel?: string | undefined;
  readonly queue?: QueuePreviewMetrics | undefined;
  /** Populated when `mode === 'VIDEO'`. */
  readonly timeSlot?: string | undefined;
  readonly durationMinutes?: number | undefined;
}

export const BOOKING_DAY_OPTIONS: readonly {
  readonly id: BookingDayId;
  readonly label: string;
  readonly sublabel: string;
}[] = [
  { id: 'today', label: 'Today', sublabel: 'Tokens open' },
  { id: 'tomorrow', label: 'Tomorrow', sublabel: 'Available' },
  { id: 'next_day', label: 'Day After', sublabel: 'Slots open' },
];

export const IN_CLINIC_SESSIONS: readonly {
  readonly id: InClinicSessionId;
  readonly label: string;
  readonly timing: string;
}[] = [
  { id: 'morning', label: 'Morning OPD', timing: '10:00 AM – 01:30 PM' },
  { id: 'afternoon', label: 'Afternoon OPD', timing: '02:00 PM – 05:00 PM' },
  { id: 'evening', label: 'Evening OPD', timing: '06:00 PM – 09:00 PM' },
];

export const VIDEO_TIME_SLOTS: readonly string[] = [
  '10:30 AM',
  '11:15 AM',
  '12:00 PM',
  '04:30 PM',
  '06:00 PM',
  '07:30 PM',
];

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function isDoctorProfileDetail(
  doctor: Doctor | DoctorProfileDetail,
): doctor is DoctorProfileDetail {
  return 'consultationOptions' in doctor;
}

/**
 * Converts either `Doctor` (list card) or `DoctorProfileDetail` (profile screen)
 * into a uniform `BookingDoctorTarget` for `<BookAppointmentModal />`.
 */
export function toBookingDoctorTarget(doctor: Doctor | DoctorProfileDetail): BookingDoctorTarget {
  const modes = doctor.consultationModes;
  const hasAnyExplicitMode = modes.length > 0;

  if (isDoctorProfileDetail(doctor)) {
    const inClinicOpt = doctor.consultationOptions.find((opt) => opt.type === 'IN_CLINIC');
    const videoOpt = doctor.consultationOptions.find((opt) => opt.type === 'VIDEO');
    const fallbackFee =
      doctor.consultationOptions[0]?.feeDisplay ??
      formatInr(doctor.consultationOptions[0]?.feeAmount ?? 500);

    const clinics: BookingClinicOption[] =
      doctor.clinics.length > 0
        ? doctor.clinics.map((c) => {
            const preset = LOCATION_COORDS[`${c.area}, ${c.city}`];
            return {
              clinicId: c.clinicId || c.id,
              clinicName: c.clinicName || 'DrPlus Partner Clinic',
              areaCity: [c.area, c.city].filter(Boolean).join(', ') || c.fullAddress,
              latitude: c.latitude ?? preset?.latitude,
              longitude: c.longitude ?? preset?.longitude,
            };
          })
        : [
            {
              clinicId: 'default-clinic',
              clinicName: 'DrPlus Partner Clinic',
              areaCity: 'Hyderabad',
              latitude: 17.4126,
              longitude: 78.4482,
            },
          ];

    return {
      doctorId: doctor.doctorId,
      fullName: doctor.fullName,
      designation: doctor.designation,
      specialization: doctor.specialization,
      profileImage: doctor.profileImage,
      verified: doctor.verified,
      clinics,
      inClinicAvailable: hasAnyExplicitMode
        ? modes.includes('IN_CLINIC') && inClinicOpt?.isAvailable !== false
        : true,
      videoAvailable: hasAnyExplicitMode
        ? modes.includes('VIDEO') && videoOpt?.isAvailable !== false
        : true,
      inClinicFeeDisplay: inClinicOpt?.feeDisplay ?? fallbackFee,
      videoFeeDisplay: videoOpt?.feeDisplay ?? fallbackFee,
      durationMinutes:
        inClinicOpt?.durationMinutes ?? videoOpt?.durationMinutes ?? 15,
    };
  }

  const feeDisplay = formatInr(doctor.feeInr);
  const areaCity = [doctor.clinic.area, doctor.clinic.city].filter(Boolean).join(', ');
  const preset = LOCATION_COORDS[areaCity];

  return {
    doctorId: doctor.doctorId,
    fullName: doctor.fullName,
    designation: doctor.designation,
    specialization: doctor.specialization,
    profileImage: doctor.profileImage,
    verified: doctor.verified,
    clinics: [
      {
        clinicId: doctor.clinic.clinicId || 'primary-clinic',
        clinicName: doctor.clinic.clinicName || 'DrPlus Partner Clinic',
        areaCity: areaCity || 'Hyderabad',
        latitude: doctor.clinic.latitude ?? preset?.latitude,
        longitude: doctor.clinic.longitude ?? preset?.longitude,
      },
    ],
    inClinicAvailable: hasAnyExplicitMode ? modes.includes('IN_CLINIC') : true,
    videoAvailable: hasAnyExplicitMode ? modes.includes('VIDEO') : true,
    inClinicFeeDisplay: feeDisplay,
    videoFeeDisplay: feeDisplay,
    durationMinutes: 15,
  };
}

/**
 * Generates realistic, deterministic UI-preview queue metrics for a clinic + session.
 * Replaced by live queue status endpoint in the upcoming Booking API stage.
 */
export function getPreviewQueueMetrics(
  doctorId: string,
  day: BookingDayId,
  session: InClinicSessionId,
): QueuePreviewMetrics {
  let seed = 0;
  for (let i = 0; i < doctorId.length; i += 1) {
    seed += doctorId.charCodeAt(i);
  }
  const sessionOffset = session === 'morning' ? 2 : session === 'afternoon' ? 5 : 8;

  if (day !== 'today') {
    const peopleAhead = (seed + sessionOffset) % 3; // 0, 1, or 2 early bookings
    const nextNum = peopleAhead + 1;
    return {
      currentServingToken: 'Starts on visit day',
      nextTokenNumber: `T-${String(nextNum).padStart(2, '0')}`,
      peopleAhead,
      estimatedWaitMinutes: Math.max(5, peopleAhead * 10),
    };
  }

  const serving = 8 + ((seed + sessionOffset) % 9); // 8..16
  const peopleAhead = 2 + ((seed + sessionOffset) % 5); // 2..6 patients ahead
  const nextNum = serving + peopleAhead + 1;

  return {
    currentServingToken: `T-${String(serving).padStart(2, '0')}`,
    nextTokenNumber: `T-${String(nextNum).padStart(2, '0')}`,
    peopleAhead,
    estimatedWaitMinutes: peopleAhead * 7,
  };
}
