import type {
  AvailabilityFilterOption,
  ConsultationModeFilter,
  DistanceFilterOption,
  Doctor,
  DoctorFilterState,
  DoctorSortOption,
  FeeRangeFilterOption,
  FetchDoctorsParams,
  RatingFilterOption,
} from '@/types/doctors';

/**
 * Filter / sort options, API query builder (`buildDoctorsQuery`), and secondary
 * client-side refinements (`filterDoctorsClientSide`) for the Find Doctors screen.
 * Mirrors `doctorplus-aarif/src/features/doctors/lib/filterOptions.ts` with full cursor pagination support.
 */

export const LOCATION_OPTIONS: readonly string[] = [
  'Banjara Hills, Hyderabad',
  'Jubilee Hills, Hyderabad',
  'Madhapur, Hyderabad',
  'Kondapur, Hyderabad',
  'Gachibowli, Hyderabad',
];

export const LOCATION_COORDS: Readonly<
  Record<string, { readonly latitude: number; readonly longitude: number }>
> = {
  'Banjara Hills, Hyderabad': { latitude: 17.4126, longitude: 78.4482 },
  'Jubilee Hills, Hyderabad': { latitude: 17.4319, longitude: 78.4089 },
  'Madhapur, Hyderabad': { latitude: 17.4483, longitude: 78.3915 },
  'Kondapur, Hyderabad': { latitude: 17.4622, longitude: 78.3568 },
  'Gachibowli, Hyderabad': { latitude: 17.4401, longitude: 78.3489 },
};

export const CONSULTATION_MODE_OPTIONS: readonly {
  readonly value: ConsultationModeFilter;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { value: 'ALL', label: 'All Modes', shortLabel: 'All Modes' },
  { value: 'IN_CLINIC', label: 'In-Clinic', shortLabel: 'In-Clinic' },
  { value: 'VIDEO', label: 'Video Consultation', shortLabel: 'Video' },
];

export const AVAILABILITY_OPTIONS: readonly {
  readonly value: AvailabilityFilterOption;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { value: 'AVAILABLE_NOW', label: 'Available Now', shortLabel: 'Available Now' },
  { value: 'AVAILABLE_TODAY', label: 'Available Today', shortLabel: 'Today' },
  { value: 'WITHIN_2_HOURS', label: 'Available Within 2 Hours', shortLabel: 'Within 2 hrs' },
  { value: 'WEEKEND', label: 'Weekend Available', shortLabel: 'Weekend' },
];

export const DISTANCE_OPTIONS: readonly {
  readonly value: DistanceFilterOption;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { value: 5, label: 'Within 5 km', shortLabel: '5 km' },
  { value: 10, label: 'Within 10 km', shortLabel: '10 km' },
  { value: 20, label: 'Within 20 km', shortLabel: '20 km' },
  { value: 50, label: 'Within 50 km', shortLabel: '50 km' },
];

export const RATING_OPTIONS: readonly {
  readonly value: RatingFilterOption;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { value: 4.5, label: '4.5+ Stars', shortLabel: '4.5+' },
  { value: 4.0, label: '4.0+ Stars', shortLabel: '4.0+' },
  { value: 3.5, label: '3.5+ Stars', shortLabel: '3.5+' },
];

export const FEE_RANGE_OPTIONS: readonly {
  readonly value: FeeRangeFilterOption;
  readonly label: string;
  readonly shortLabel: string;
}[] = [
  { value: 'UNDER_300', label: 'Under ₹300', shortLabel: 'Under ₹300' },
  { value: '300_500', label: '₹300 – ₹500', shortLabel: '₹300–500' },
  { value: '500_1000', label: '₹500 – ₹1,000', shortLabel: '₹500–1,000' },
  { value: 'ABOVE_1000', label: 'Above ₹1,000', shortLabel: '₹1,000+' },
];

export const SORT_OPTIONS: readonly { readonly value: DoctorSortOption; readonly label: string }[] =
  [
    { value: 'RELEVANCE', label: 'Relevance' },
    { value: 'DISTANCE', label: 'Nearest to Me' },
    { value: 'RATING', label: 'Highest Rated' },
    { value: 'EXPERIENCE', label: 'Most Experienced' },
    { value: 'FEE_LOW', label: 'Lowest Consultation Fee' },
  ];

/**
 * Frontend-selectable `limit` values supported by `GET /v1/doctors` (`min: 1, max: 50`).
 */
export const PAGE_SIZE_OPTIONS: readonly number[] = [5, 10, 15, 20, 50];
export const DEFAULT_PAGE_SIZE = 5;
export const MAX_BACKEND_PAGE_LIMIT = 50;

export const EMPTY_DOCTOR_FILTERS: DoctorFilterState = {
  consultationMode: 'ALL',
  availability: [],
  distanceKm: null,
  minRating: null,
  feeRanges: [],
};

export function toggleInList<T>(list: readonly T[], value: T): readonly T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function countActiveFilters(filters: DoctorFilterState): number {
  let count = 0;
  if (filters.consultationMode !== 'ALL') count += 1;
  count += filters.availability.length;
  if (filters.distanceKm !== null) count += 1;
  if (filters.minRating !== null) count += 1;
  count += filters.feeRanges.length;
  return count;
}

/**
 * Returns `true` when any active filter/sort requires client-side evaluation
 * (availability status rules, minimum rating, disjoint multi-band fees, or experience sort).
 */
export function hasClientOnlyRefinement(
  filters: DoctorFilterState,
  sortBy: DoctorSortOption,
): boolean {
  return (
    filters.availability.length > 0 ||
    filters.minRating !== null ||
    filters.feeRanges.length > 1 ||
    sortBy === 'EXPERIENCE'
  );
}

// --- API Query Builder (`GET /v1/doctors`) ------------------------------------------------

const FEE_BOUNDS: Readonly<
  Record<FeeRangeFilterOption, { readonly min?: number; readonly max?: number }>
> = {
  UNDER_300: { min: 0, max: 299 },
  '300_500': { min: 300, max: 500 },
  '500_1000': { min: 500, max: 1000 },
  ABOVE_1000: { min: 1001 },
};

const API_SORT_MAP: Readonly<Record<DoctorSortOption, string>> = {
  RELEVANCE: 'relevance',
  DISTANCE: 'distance',
  RATING: 'rating',
  EXPERIENCE: 'relevance',
  FEE_LOW: 'fee',
};

export interface BuildDoctorsQueryInput {
  readonly searchQuery: string;
  readonly specialty?: string | null | undefined;
  readonly location: string;
  readonly userCoords?: { readonly latitude: number; readonly longitude: number } | null | undefined;
  readonly isLiveGps?: boolean | undefined;
  readonly filters: DoctorFilterState;
  readonly sortBy: DoctorSortOption;
  readonly limit: number;
  readonly cursor?: string | undefined;
  readonly page?: number | undefined;
}

/**
 * Converts UI search, patient GPS coordinates / location, filter, sort, cursor, and limit state
 * into query parameters for `GET /v1/doctors`.
 */
export function buildDoctorsQuery({
  searchQuery,
  specialty,
  location,
  userCoords,
  isLiveGps = false,
  filters,
  sortBy,
  limit,
  cursor,
  page,
}: BuildDoctorsQueryInput): FetchDoctorsParams {
  const trimmedSearch = searchQuery.trim();
  const activeCoords = userCoords ?? LOCATION_COORDS[location];
  const shouldSendGeo =
    Boolean(activeCoords) &&
    (filters.distanceKm !== null || sortBy === 'DISTANCE' || isLiveGps);
  const effectiveRadiusKm = filters.distanceKm ?? MAX_BACKEND_PAGE_LIMIT;

  let feeMin: number | undefined;
  let feeMax: number | undefined;
  if (filters.feeRanges.length > 0) {
    const mins = filters.feeRanges.map((r) => FEE_BOUNDS[r].min ?? 0);
    const hasOpenUpper = filters.feeRanges.some((r) => FEE_BOUNDS[r].max === undefined);
    feeMin = Math.min(...mins);
    if (!hasOpenUpper) {
      const maxs = filters.feeRanges.map((r) => FEE_BOUNDS[r].max ?? 0);
      feeMax = Math.max(...maxs);
    }
  }

  return {
    ...(specialty ? { spec: specialty.toLowerCase() } : {}),
    ...(trimmedSearch !== '' ? { q: trimmedSearch } : {}),
    mode: filters.consultationMode === 'ALL' ? 'all' : filters.consultationMode,
    ...(shouldSendGeo && activeCoords
      ? {
          lat: activeCoords.latitude,
          lng: activeCoords.longitude,
          radiusKm: effectiveRadiusKm,
          ...(filters.distanceKm === null ? { allowGlobalFallback: true } : {}),
        }
      : {}),
    ...(feeMin !== undefined && feeMin > 0 ? { feeMin } : {}),
    ...(feeMax !== undefined ? { feeMax } : {}),
    sort: shouldSendGeo ? API_SORT_MAP[sortBy] : sortBy === 'DISTANCE' ? 'relevance' : API_SORT_MAP[sortBy],
    ...(cursor ? { cursor } : {}),
    limit,
    ...(page !== undefined ? { page } : {}),
  };
}

// --- Secondary Client-Side Filtering & Sorting --------------------------------------------

function matchesAvailability(doctor: Doctor, selected: readonly AvailabilityFilterOption[]) {
  if (selected.length === 0) return true;
  const { status } = doctor.availability;
  return selected.some((rule) => {
    switch (rule) {
      case 'AVAILABLE_NOW':
        return status === 'AVAILABLE';
      case 'AVAILABLE_TODAY':
        return status === 'AVAILABLE' || status === 'AVAILABLE_TODAY' || status === 'AVAILABLE_SOON';
      case 'WITHIN_2_HOURS':
        return status === 'AVAILABLE' || status === 'AVAILABLE_SOON';
      case 'WEEKEND':
        return status !== 'UNAVAILABLE';
    }
  });
}

function matchesFeeRanges(feeInr: number, selected: readonly FeeRangeFilterOption[]) {
  if (selected.length === 0) return true;
  return selected.some((range) => {
    switch (range) {
      case 'UNDER_300':
        return feeInr < 300;
      case '300_500':
        return feeInr >= 300 && feeInr <= 500;
      case '500_1000':
        return feeInr > 500 && feeInr <= 1000;
      case 'ABOVE_1000':
        return feeInr > 1000;
    }
  });
}

/**
 * Applies secondary UI filters/sorts not handled directly by backend query parameters
 * (availability rules, minimum rating, multi-band fee accuracy, and experience sort).
 */
export function filterDoctorsClientSide(
  doctors: readonly Doctor[],
  filters: DoctorFilterState,
  sortBy: DoctorSortOption,
): readonly Doctor[] {
  const filtered = doctors.filter((doctor) => {
    if (!matchesAvailability(doctor, filters.availability)) return false;
    if (filters.minRating !== null && doctor.rating.avg < filters.minRating) return false;
    if (!matchesFeeRanges(doctor.feeInr, filters.feeRanges)) return false;
    return true;
  });

  if (sortBy === 'EXPERIENCE') {
    return [...filtered].sort((a, b) => b.experienceYears - a.experienceYears);
  }
  return filtered;
}

// --- Active Filter Chips ------------------------------------------------------------------

export interface ActiveFilterChip {
  readonly id: string;
  readonly label: string;
  readonly onRemove: () => void;
}

const FEE_CHIP_LABELS: Readonly<Record<FeeRangeFilterOption, string>> = {
  UNDER_300: 'Under ₹300',
  '300_500': '₹300–₹500',
  '500_1000': '₹500–₹1,000',
  ABOVE_1000: 'Above ₹1,000',
};

export function buildActiveFilterChips(
  filters: DoctorFilterState,
  onChange: (next: DoctorFilterState) => void,
  activeSpecialty?: string | null,
  onClearSpecialty?: () => void,
): readonly ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (activeSpecialty && onClearSpecialty) {
    chips.push({
      id: `specialty:${activeSpecialty}`,
      label: activeSpecialty,
      onRemove: onClearSpecialty,
    });
  }

  if (filters.consultationMode !== 'ALL') {
    chips.push({
      id: `mode:${filters.consultationMode}`,
      label: filters.consultationMode === 'IN_CLINIC' ? 'In-Clinic' : 'Video Consultation',
      onRemove: () => onChange({ ...filters, consultationMode: 'ALL' }),
    });
  }

  for (const option of AVAILABILITY_OPTIONS) {
    if (!filters.availability.includes(option.value)) continue;
    chips.push({
      id: `avail:${option.value}`,
      label: option.label,
      onRemove: () =>
        onChange({
          ...filters,
          availability: filters.availability.filter((item) => item !== option.value),
        }),
    });
  }

  if (filters.distanceKm !== null) {
    chips.push({
      id: `distance:${String(filters.distanceKm)}`,
      label: `Within ${String(filters.distanceKm)} km`,
      onRemove: () => onChange({ ...filters, distanceKm: null }),
    });
  }

  if (filters.minRating !== null) {
    chips.push({
      id: `rating:${String(filters.minRating)}`,
      label: `★ ${filters.minRating.toFixed(1)}+`,
      onRemove: () => onChange({ ...filters, minRating: null }),
    });
  }

  for (const range of filters.feeRanges) {
    chips.push({
      id: `fee:${range}`,
      label: FEE_CHIP_LABELS[range],
      onRemove: () =>
        onChange({ ...filters, feeRanges: filters.feeRanges.filter((item) => item !== range) }),
    });
  }

  return chips;
}
